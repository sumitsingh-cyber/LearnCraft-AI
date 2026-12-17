import { db } from "../../../../configs/db.server";
import {
  CourseList,
  Chapters,
  CourseChunks,
  UserProgress,
  TutorConversations,
  StudyArtifacts,
} from "../../../../configs/schema";
import { eq } from "drizzle-orm";
import {
  getAuthenticatedUser,
  getAuthorizedCourse,
  requireAuthenticatedUser,
} from "../../../../lib/auth";
import { validateCourseId, validateCourseUpdatePayload } from "../../../../lib/validation";
import { apiError, apiSuccess } from "../../../../lib/api-response";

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

    return apiSuccess({ ...course, isOwner });
  } catch (err) {
    console.error("Get course error:", err?.message);
    return apiError("Internal Server Error", 500);
  }
}

export async function PUT(req, { params }) {
  try {
    const { courseId } = await params;
    if (!validateCourseId(courseId)) {
      return apiError("Invalid course ID", 400);
    }

    const user = await requireAuthenticatedUser();
    const { course, isOwner, status, error } = await getAuthorizedCourse(courseId, user);

    if (error || !course) {
      return apiError(error || "Course not found", status);
    }
    if (!isOwner) {
      return apiError("Only the course owner can edit this course", 403);
    }

    const body = await req.json();
    const validation = validateCourseUpdatePayload(body);
    if (!validation.ok) {
      return apiError(validation.error, 400);
    }

    const { courseOutput } = validation.data;
    const updatedFields = {
      courseOutput: JSON.stringify(courseOutput),
    };

    if (courseOutput.courseTitle) {
      updatedFields.name = String(courseOutput.courseTitle).slice(0, 200);
    }
    if (courseOutput.imageUrl) {
      updatedFields.courseBanner = String(courseOutput.imageUrl).slice(0, 500);
    }
    if (Array.isArray(courseOutput.chapters)) {
      updatedFields.noOfChapters = String(courseOutput.chapters.length);
    }

    const [updated] = await db
      .update(CourseList)
      .set(updatedFields)
      .where(eq(CourseList.courseId, courseId))
      .returning({
        id: CourseList.id,
        courseId: CourseList.courseId,
        name: CourseList.name,
      });

    return apiSuccess({ message: "Course updated successfully", updated });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Update course error:", err?.message);
    return apiError("Failed to update course", 500);
  }
}

export async function DELETE(req, { params }) {
  try {
    const { courseId } = await params;
    if (!validateCourseId(courseId)) {
      return apiError("Invalid course ID", 400);
    }

    const user = await requireAuthenticatedUser();
    const { course, isOwner, status, error } = await getAuthorizedCourse(courseId, user);

    if (error || !course) {
      return apiError(error || "Course not found", status);
    }
    if (!isOwner) {
      return apiError("Only the course owner can delete this course", 403);
    }

    // Clean up dependent records safely
    await db.delete(Chapters).where(eq(Chapters.courseId, courseId));
    await Promise.allSettled([
      db.delete(CourseChunks).where(eq(CourseChunks.courseId, courseId)),
      db.delete(UserProgress).where(eq(UserProgress.courseId, courseId)),
      db.delete(TutorConversations).where(eq(TutorConversations.courseId, courseId)),
      db.delete(StudyArtifacts).where(eq(StudyArtifacts.courseId, courseId)),
    ]);

    const [deleted] = await db
      .delete(CourseList)
      .where(eq(CourseList.courseId, courseId))
      .returning({ courseId: CourseList.courseId });

    return apiSuccess({
      message: "Course deleted successfully",
      deletedCourseId: deleted?.courseId || courseId,
    });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Delete course error:", err?.message);
    return apiError("Failed to delete course", 500);
  }
}
