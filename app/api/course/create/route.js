import { v4 as uuidv4 } from "uuid";
import { insertCourse } from "../../../../configs/db.server";
import { generateCourseLayout, safeParseJson } from "../../../../lib/groq";
import { requireAuthenticatedUser } from "../../../../lib/auth";
import { checkRateLimit } from "../../../../lib/rate-limit";
import { sanitizeString } from "../../../../lib/validation";
import { apiError, apiSuccess } from "../../../../lib/api-response";

export const maxDuration = 60;

export async function POST(req) {
  try {
    const user = await requireAuthenticatedUser();
    const rate = checkRateLimit(user.userId, "course-create", 10, 60_000);
    if (!rate.allowed) {
      return apiError(
        `Too many generation requests. Wait ${rate.retryAfterSeconds}s and retry.`,
        429
      );
    }

    const body = await req.json();
    const category = sanitizeString(body.category, 100) || "Programming";
    const topic = sanitizeString(body.topic, 200);
    const description = sanitizeString(body.description, 500);
    const level = sanitizeString(body.Level || body.level, 50) || "Beginner";
    const duration = sanitizeString(body.Duration || body.duration, 50) || "1 Hour";
    const displayVideo = sanitizeString(body.DisplayVideo || body.includeVideo, 10) || "Yes";
    const noOfChapters = Math.min(Math.max(parseInt(body.noOfChapters, 10) || 4, 1), 15);

    if (!topic) {
      return apiError("Course topic is required.", 400);
    }

    const prompt = `Generate a Course Tutorial. Output ONLY valid JSON with this structure: { "courseTitle": "string", "description": "string", "chapters": [{ "chapterName": "string", "about": "string", "duration": "string" }] }. Details: Category:${category}, Topic:${topic}${description ? `, Description:${description}` : ""}, Level:${level}, Duration:${duration}, NoOfChapters:${noOfChapters}`;

    const generatedText = await generateCourseLayout(prompt);
    const parsedLayout = safeParseJson(generatedText, null);

    if (!parsedLayout || !Array.isArray(parsedLayout.chapters) || parsedLayout.chapters.length === 0) {
      return apiError("AI returned an invalid course outline. Please try again.", 502);
    }

    const courseId = uuidv4();
    const course = await insertCourse({
      courseId,
      name: parsedLayout.courseTitle || topic || "Untitled Course",
      category,
      level,
      includeVideo: displayVideo,
      Duration: duration,
      noOfChapters: String(parsedLayout.chapters.length),
      courseOutput: JSON.stringify(parsedLayout),
      createdBy: user.email || user.userId,
      userName: user.fullName || "Learner",
      userProfileImage: user.imageUrl || "",
    });

    return apiSuccess({ ok: true, course }, 201);
  } catch (err) {
    if (err?.status === 401) {
      return apiError("Please sign in to create a course.", 401);
    }
    if (err?.code === "MISSING_GROQ_API_KEY") {
      return apiError("GROQ_API_KEY is not configured on the server.", 503);
    }
    if (err?.message?.includes("DATABASE_URL")) {
      return apiError("DATABASE_URL is not configured on the server.", 503);
    }
    console.error("POST /api/course/create error:", err?.message);
    return apiError(err?.message || "Failed to generate and save course.", 500);
  }
}
