import { db } from "../../../../../configs/db.server";
import { Chapters, CourseChunks } from "../../../../../configs/schema";
import { eq } from "drizzle-orm";
import { requireAuthenticatedUser, getAuthorizedCourse } from "../../../../../lib/auth";
import { validateCourseId } from "../../../../../lib/validation";
import { apiError, apiSuccess } from "../../../../../lib/api-response";

export async function POST(req, { params }) {
  try {
    const { courseId } = await params;
    if (!validateCourseId(courseId)) {
      return apiError("Invalid course ID", 400);
    }

    const user = await requireAuthenticatedUser();
    const { isOwner, status, error } = await getAuthorizedCourse(courseId, user);
    if (error) return apiError(error, status);
    if (!isOwner) return apiError("Only the course owner can clear chapters", 403);

    await db.delete(Chapters).where(eq(Chapters.courseId, courseId));
    await db.delete(CourseChunks).where(eq(CourseChunks.courseId, courseId)).catch(() => {});

    return apiSuccess({ success: true });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Error clearing chapters:", err?.message);
    return apiError("Failed to clear chapters", 500);
  }
}
