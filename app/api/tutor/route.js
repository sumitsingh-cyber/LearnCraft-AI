import { db } from "../../../configs/db.server";
import { Chapters, TutorConversations } from "../../../configs/schema";
import { and, asc, eq } from "drizzle-orm";
import { requireAuthenticatedUser, getAuthorizedCourse } from "../../../lib/auth";
import { checkRateLimit } from "../../../lib/rate-limit";
import { retrieveCourseContext, ingestCourseChunks } from "../../../lib/rag";
import { generateTutorResponse, safeParseJson } from "../../../lib/groq";
import { validateCourseId, validateTutorRequest } from "../../../lib/validation";
import { apiError, apiSuccess } from "../../../lib/api-response";

export async function GET(req) {
  try {
    const user = await requireAuthenticatedUser();
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId") || "";
    const chapterIndex = Math.max(0, parseInt(searchParams.get("chapterIndex") || "0", 10) || 0);

    if (!validateCourseId(courseId)) {
      return apiError("Valid courseId is required", 400);
    }

    const { status, error } = await getAuthorizedCourse(courseId, user, {
      allowPublished: true,
    });
    if (error) return apiError(error, status);

    let messages = [];
    try {
      messages = await db
        .select()
        .from(TutorConversations)
        .where(
          and(
            eq(TutorConversations.userId, user.userId),
            eq(TutorConversations.courseId, courseId),
            eq(TutorConversations.chapterIndex, chapterIndex)
          )
        )
        .orderBy(asc(TutorConversations.id));
    } catch {
      messages = [];
    }

    return apiSuccess({ messages });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Tutor GET error:", err?.message);
    return apiError("Failed to load tutor history", 500);
  }
}

export async function POST(req) {
  try {
    const user = await requireAuthenticatedUser();
    const rate = checkRateLimit(user.userId, "ai-tutor", 25, 60_000);
    if (!rate.allowed) {
      return apiError(`Rate limit reached. Try again in ${rate.retryAfterSeconds}s.`, 429);
    }

    const body = await req.json();
    const validation = validateTutorRequest(body);
    if (!validation.ok) {
      return apiError(validation.error, 400);
    }

    const { courseId, question, chapterIndex, mode } = validation.data;
    const { course, status, error } = await getAuthorizedCourse(courseId, user, {
      allowPublished: true,
    });
    if (error || !course) return apiError(error || "Course not found", status);

    // Retrieve course-scoped RAG chunks; lazily ingest if none exist yet
    let chunks = await retrieveCourseContext(courseId, question, chapterIndex, 5);
    if (chunks.length === 0) {
      const existingChapters = await db
        .select()
        .from(Chapters)
        .where(eq(Chapters.courseId, courseId));
      if (existingChapters.length > 0) {
        await ingestCourseChunks(courseId, existingChapters);
        chunks = await retrieveCourseContext(courseId, question, chapterIndex, 5);
      }
    }

    let history = [];
    try {
      history = await db
        .select()
        .from(TutorConversations)
        .where(
          and(
            eq(TutorConversations.userId, user.userId),
            eq(TutorConversations.courseId, courseId),
            eq(TutorConversations.chapterIndex, chapterIndex)
          )
        )
        .orderBy(asc(TutorConversations.id));
    } catch {
      history = [];
    }

    const parsedCourse = safeParseJson(course.courseOutput, {});
    const chapters = parsedCourse.chapters || parsedCourse.Chapters || [];
    const currentChapter = chapters[chapterIndex] || {};
    const chapterTitle =
      currentChapter.chapterName ||
      currentChapter.ChapterName ||
      currentChapter.chapterTitle ||
      `Chapter ${chapterIndex + 1}`;

    const reply = await generateTutorResponse({
      question,
      courseTitle: parsedCourse.courseTitle || course.name,
      chapterTitle,
      contextChunks: chunks,
      history,
      mode,
    });

    const sources = chunks.map((c, idx) => ({
      index: idx + 1,
      chapterIndex: c.chapterIndex,
      chapterTitle: c.chapterTitle,
      sectionTitle: c.sectionTitle,
    }));

    try {
      await db.insert(TutorConversations).values([
        {
          userId: user.userId,
          courseId,
          chapterIndex,
          role: "user",
          message: question,
          sources: null,
        },
        {
          userId: user.userId,
          courseId,
          chapterIndex,
          role: "assistant",
          message: reply,
          sources,
        },
      ]);
    } catch (dbErr) {
      console.warn("Could not persist tutor conversation:", dbErr?.message);
    }

    return apiSuccess({ reply, sources });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Tutor POST error:", err?.message);
    return apiError("AI Tutor failed to respond. Please try again.", 500);
  }
}
