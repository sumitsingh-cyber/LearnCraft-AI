"use server";

import { insertCourse } from "../../../configs/db.server";
import { v4 as uuidv4 } from "uuid";
import { generateCourseLayout } from "../../../lib/groq";
import { requireAuthenticatedUser } from "../../../lib/auth";
import { checkRateLimit } from "../../../lib/rate-limit";

function getGenerationErrorMessage(error) {
  if (error?.status === 401) {
    return "Authentication required or Groq rejected the API key.";
  }
  if (error?.code === "MISSING_GROQ_API_KEY") {
    return "Course generation is not configured. Add GROQ_API_KEY to your environment variables.";
  }
  if (error?.status === 403) {
    return "Groq denied access to this model or API key. Check model access and usage limits.";
  }
  if (error?.status === 429) {
    return "Rate limit reached. Wait a moment and try again.";
  }
  return "Course generation failed. Please try again.";
}

export async function generateCourseLayoutAction(prompt) {
  try {
    const user = await requireAuthenticatedUser();
    const rate = checkRateLimit(user.userId, "course-layout", 10, 60_000);
    if (!rate.allowed) {
      return {
        ok: false,
        error: `Too many generation requests. Wait ${rate.retryAfterSeconds}s and retry.`,
      };
    }

    if (!prompt || typeof prompt !== "string" || prompt.length > 4000) {
      return { ok: false, error: "Invalid course generation prompt." };
    }

    return { ok: true, content: await generateCourseLayout(prompt) };
  } catch (err) {
    console.error("generateCourseLayoutAction error:", err?.message);
    return { ok: false, error: getGenerationErrorMessage(err) };
  }
}

export async function createCourseRecord(courseLayout, userCourseInput, userInfo) {
  try {
    const user = await requireAuthenticatedUser();
    const id = uuidv4();

    const parsedLayout =
      typeof courseLayout === "string" ? JSON.parse(courseLayout) : courseLayout;
    const chapterCount = Array.isArray(parsedLayout?.chapters)
      ? parsedLayout.chapters.length
      : Number(userCourseInput?.noOfChapters) || 0;

    const newCourse = await insertCourse({
      courseId: id,
      name:
        parsedLayout?.courseTitle ||
        userCourseInput?.topic ||
        "Untitled Course",
      category: userCourseInput?.category || parsedLayout?.category || "Programming",
      level: userCourseInput?.Level || parsedLayout?.level || "Beginner",
      includeVideo: userCourseInput?.DisplayVideo || "Yes",
      Duration: userCourseInput?.Duration || "1 Hour",
      noOfChapters: String(chapterCount),
      courseOutput: JSON.stringify(parsedLayout),
      createdBy: user.email || user.userId,
      userName: user.fullName || userInfo?.userName || "Learner",
      userProfileImage: user.imageUrl || userInfo?.userProfileImage || "",
    });

    return { ok: true, course: newCourse };
  } catch (err) {
    console.error("createCourseRecord error:", err?.message);
    if (err?.status === 401) {
      return { ok: false, error: "Please sign in to save your course." };
    }
    if (err?.message?.includes("DATABASE_URL")) {
      return {
        ok: false,
        error: "Database is not configured on the server (DATABASE_URL missing).",
      };
    }
    return {
      ok: false,
      error: `Failed to save the course to the database: ${err?.message || "Unknown error"}`,
    };
  }
}
