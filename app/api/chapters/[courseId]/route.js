import { db } from "../../../../configs/db.server";
import { Chapters } from "../../../../configs/schema";
import { eq, asc } from "drizzle-orm";
import { getAuthenticatedUser, getAuthorizedCourse } from "../../../../lib/auth";
import { validateCourseId } from "../../../../lib/validation";
import { apiError, apiSuccess } from "../../../../lib/api-response";

export async function GET(req, { params }) {
  try {
    const { courseId } = await params;
    if (!validateCourseId(courseId)) {
      return apiError("Course ID required", 400);
    }

    const user = await getAuthenticatedUser();
    const { course, status, error } = await getAuthorizedCourse(courseId, user, {
      allowPublished: true,
    });

    if (error || !course) {
      return apiError(error || "Course not found", status);
    }

    const chapters = await db
      .select()
      .from(Chapters)
      .where(eq(Chapters.courseId, courseId))
      .orderBy(asc(Chapters.chapterIndex), asc(Chapters.id));

    const parsedChapters = chapters.map((ch) => {
      let content = {};
      try {
        content = typeof ch.content === "string" ? JSON.parse(ch.content) : ch.content || {};
      } catch {
        content = {};
      }

      content.videoId = ch.videoId || content.videoId || null;

      if (Array.isArray(content.chapters)) {
        content.chapters = content.chapters.map((sub) => ({
          ...sub,
          videoId: sub.videoId || content.videoId,
        }));
      }

      return {
        id: ch.id,
        courseId: ch.courseId,
        chapterIndex: ch.chapterIndex ?? 0,
        userName: ch.userName,
        videoId: ch.videoId || content.videoId || null,
        content,
      };
    });

    return apiSuccess(parsedChapters);
  } catch (err) {
    console.error("Error fetching chapters:", err?.message);
    return apiError("Failed to fetch chapters", 500);
  }
}
