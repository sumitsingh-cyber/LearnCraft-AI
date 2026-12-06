import { db } from "../../../../../configs/db.server";
import { Chapters } from "../../../../../configs/schema";
import { eq, asc } from "drizzle-orm";
import { getAuthenticatedUser, getAuthorizedCourse } from "../../../../../lib/auth";
import { validateCourseId } from "../../../../../lib/validation";
import { apiError, apiSuccess } from "../../../../../lib/api-response";

export async function GET(req, { params }) {
  try {
    const { courseId } = await params;
    if (!validateCourseId(courseId)) {
      return apiError("Invalid course ID", 400);
    }

    const user = await getAuthenticatedUser();
    const { course, isOwner, status, error } = await getAuthorizedCourse(courseId, user, {
      allowPublished: true,
    });

    if (error || !course) {
      return apiError(error || "Course not found", status);
    }

    let chaptersRes = [];
    try {
      chaptersRes = await db
        .select()
        .from(Chapters)
        .where(eq(Chapters.courseId, courseId))
        .orderBy(asc(Chapters.chapterIndex), asc(Chapters.id));
    } catch {
      chaptersRes = await db
        .select()
        .from(Chapters)
        .where(eq(Chapters.courseId, courseId))
        .orderBy(asc(Chapters.id));
    }

    const parsedOutput = JSON.parse(course.courseOutput || "{}");
    const layoutChapters = parsedOutput.chapters || parsedOutput.Chapters || [];

    const enrichedChapters = layoutChapters.map((chapter, index) => {
      const dbChapter = chaptersRes.find((c) => c.chapterIndex === index) || chaptersRes[index];

      if (dbChapter) {
        const content =
          typeof dbChapter.content === "string"
            ? JSON.parse(dbChapter.content || "{}")
            : dbChapter.content || {};

        return {
          ...chapter,
          ...content,
          chapterIndex: index,
          videoId: dbChapter.videoId || chapter.videoId || null,
          id: dbChapter.id,
        };
      }

      return { ...chapter, chapterIndex: index };
    });

    if (parsedOutput.chapters) parsedOutput.chapters = enrichedChapters;
    else if (parsedOutput.Chapters) parsedOutput.Chapters = enrichedChapters;
    else parsedOutput.chapters = enrichedChapters;

    return apiSuccess({
      ...parsedOutput,
      courseMeta: {
        courseId: course.courseId,
        name: course.name,
        category: course.category,
        level: course.level,
        Duration: course.Duration,
        courseBanner: course.courseBanner,
        publish: course.publish,
        userName: course.userName,
        isOwner,
      },
    });
  } catch (error) {
    console.error("Error fetching full course info:", error?.message);
    return apiError("Internal Server Error", 500);
  }
}
