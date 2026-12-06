import "server-only";
import { auth, currentUser } from "@clerk/nextjs/server";
import { db } from "../configs/db.server";
import { CourseList } from "../configs/schema";
import { eq } from "drizzle-orm";

/**
 * Resolve the authenticated Clerk user (id + primary email).
 * Returns null when unauthenticated.
 */
export async function getAuthenticatedUser() {
  const { userId, sessionClaims } = await auth();
  if (!userId) return null;

  let user = null;
  try {
    user = await currentUser();
  } catch (err) {
    console.warn("Clerk currentUser() fallback to sessionClaims:", err?.message);
  }

  const email =
    user?.primaryEmailAddress?.emailAddress ||
    user?.emailAddresses?.[0]?.emailAddress ||
    sessionClaims?.email ||
    sessionClaims?.primary_email_address ||
    null;

  return {
    userId,
    email,
    fullName:
      user?.fullName ||
      user?.firstName ||
      sessionClaims?.fullName ||
      sessionClaims?.firstName ||
      "Learner",
    imageUrl: user?.imageUrl || "",
  };
}

/**
 * Require an authenticated user, throwing an error with status 401 if missing.
 */
export async function requireAuthenticatedUser() {
  const user = await getAuthenticatedUser();
  if (!user) {
    const err = new Error("Authentication required");
    err.status = 401;
    throw err;
  }
  return user;
}

/**
 * Check if a user owns a course record (supports legacy email-based and userId-based createdBy).
 */
export function isCourseOwner(course, user) {
  if (!course || !user) return false;
  if (user.userId && course.createdBy === user.userId) return true;
  if (user.email && course.createdBy === user.email) return true;
  if (user.email && course.userName === user.email) return true;
  return false;
}

/**
 * Fetch a course by courseId and verify the user either owns it or (if allowPublished) it is published.
 */
export async function getAuthorizedCourse(courseId, user, { allowPublished = false } = {}) {
  if (!courseId) return { course: null, status: 400, error: "Course ID is required" };

  const rows = await db
    .select()
    .from(CourseList)
    .where(eq(CourseList.courseId, courseId));

  if (!rows || rows.length === 0) {
    return { course: null, status: 404, error: "Course not found" };
  }

  const course = rows[0];
  const owner = isCourseOwner(course, user);

  if (owner || (allowPublished && course.publish)) {
    return { course, isOwner: owner, status: 200, error: null };
  }

  return {
    course: null,
    isOwner: false,
    status: user ? 403 : 401,
    error: user ? "You do not have permission to access this course" : "Authentication required",
  };
}
