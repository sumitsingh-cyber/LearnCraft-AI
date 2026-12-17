import { db } from "../../../../../configs/db.server";
import { Chapters, CourseList } from "../../../../../configs/schema";
import { getVideos } from "../../../../../configs/service";
import { generateChapterContent, safeParseJson } from "../../../../../lib/groq";
import { requireAuthenticatedUser, getAuthorizedCourse } from "../../../../../lib/auth";
import { checkRateLimit } from "../../../../../lib/rate-limit";
import { ingestCourseChunks } from "../../../../../lib/rag";
import { validateCourseId } from "../../../../../lib/validation";
import { apiError, apiSuccess } from "../../../../../lib/api-response";
import { and, eq } from "drizzle-orm";

export const maxDuration = 60;

export async function POST(req, { params }) {
  try {
    const { courseId } = await params;
    if (!validateCourseId(courseId)) {
      return apiError("Invalid course ID", 400);
    }

    const user = await requireAuthenticatedUser();
    const rate = checkRateLimit(user.userId, "chapter-generate", 10, 60_000);
    if (!rate.allowed) {
      return apiError(
        `Rate limit reached. Please wait ${rate.retryAfterSeconds}s before regenerating.`,
        429
      );
    }

    const { course, isOwner, status, error } = await getAuthorizedCourse(courseId, user);
    if (error || !course) return apiError(error || "Course not found", status);
    if (!isOwner) return apiError("Only the course owner can generate chapters", 403);

    const body = await req.json().catch(() => ({}));
    const targetChapterIndex =
      body?.chapterIndex !== undefined && body?.chapterIndex !== null
        ? parseInt(body.chapterIndex, 10)
        : null;

    const courseData = safeParseJson(course.courseOutput, {}) || {};
    const chapters = courseData.chapters || courseData.Chapters || [];
    if (!chapters.length) {
      return apiError("Course outline has no chapters to generate", 400);
    }

    const indicesToGenerate =
      targetChapterIndex !== null && targetChapterIndex >= 0 && targetChapterIndex < chapters.length
        ? [targetChapterIndex]
        : chapters.map((_, idx) => idx);

    if (targetChapterIndex === null) {
      await db.delete(Chapters).where(eq(Chapters.courseId, courseId));
    } else {
      await db
        .delete(Chapters)
        .where(and(eq(Chapters.courseId, courseId), eq(Chapters.chapterIndex, targetChapterIndex)));
    }

    const includeVideo = course.includeVideo !== "No";
    const generatedRecords = [];

    for (const i of indicesToGenerate) {
      const chapter = chapters[i];
      const chapterTitle =
        chapter.chapterName || chapter.ChapterName || chapter.name || `Chapter ${i + 1}`;

      let videoId = null;
      let detailedContent = {};

      try {
        const aiResponse = await generateChapterContent(chapterTitle, {
          courseTitle: courseData.courseTitle || course.name,
          level: course.level,
          about: chapter.about,
        });
        detailedContent = safeParseJson(aiResponse, {}) || {};
      } catch (e) {
        console.error(`Chapter generation error for ${chapterTitle}:`, e?.message);
        detailedContent = {
          chapterName: chapterTitle,
          about: chapter.about || "",
          fields: [
            {
              fieldName: "Lesson Overview",
              description:
                chapter.about ||
                "Content generation encountered a temporary issue. Use Regenerate Lesson to retry.",
              codeExample: "",
            },
          ],
        };
      }

      if (includeVideo) {
        const usedVideoIds = new Set();
        const pickUniqueVideo = (videos) => {
          if (!Array.isArray(videos) || videos.length === 0) return null;
          const unique = videos.find(
            (v) => v?.id?.videoId && !usedVideoIds.has(v.id.videoId)
          );
          const chosen = unique?.id?.videoId || videos[0]?.id?.videoId || null;
          if (chosen) usedVideoIds.add(chosen);
          return chosen;
        };

        try {
          const query = `${chapterTitle} ${courseData.category || course.category || ""}`.trim();
          const videos = await getVideos(query);
          videoId = pickUniqueVideo(videos) || "zOjov-2OZ0E";
        } catch (ytErr) {
          console.warn(`YouTube fetch failed for ${chapterTitle}:`, ytErr?.message);
          videoId = "zOjov-2OZ0E";
        }

        // Fetch a dedicated YouTube video for each topic/field in the chapter
        if (Array.isArray(detailedContent?.fields) && detailedContent.fields.length > 0) {
          await Promise.all(
            detailedContent.fields.map(async (field) => {
              const topicName = field?.fieldName || field?.name || "";
              if (!topicName) return;
              try {
                const topicQuery = `${topicName} ${course.name || ""} ${courseData.category || course.category || ""}`.trim();
                const topicVideos = await getVideos(topicQuery);
                const topicVideoId = pickUniqueVideo(topicVideos) || videoId;
                field.videoId = topicVideoId;
              } catch {
                field.videoId = videoId;
              }
            })
          );
        }
      }

      const mergedContent = {
        ...chapter,
        ...detailedContent,
      };

      const [inserted] = await db
        .insert(Chapters)
        .values({
          courseId,
          content: mergedContent,
          videoId,
          userName: course.userName || user.fullName || "Learner",
          chapterIndex: i,
        })
        .returning({
          id: Chapters.id,
          courseId: Chapters.courseId,
        });

      generatedRecords.push(inserted);
    }

    // Re-ingest all chapters for Course-Grounded RAG
    const allChapters = await db
      .select()
      .from(Chapters)
      .where(eq(Chapters.courseId, courseId));
    await ingestCourseChunks(courseId, allChapters);

    await db
      .update(CourseList)
      .set({ publish: true })
      .where(eq(CourseList.courseId, courseId));

    return apiSuccess({
      result: "Full content generated successfully",
      chaptersGenerated: generatedRecords.length,
    });
  } catch (e) {
    if (e?.status === 401) return apiError("Authentication required", 401);
    console.error("Generation Route Error:", e);
    return apiError(e?.message || "Failed to generate course chapters", 500);
  }
}
