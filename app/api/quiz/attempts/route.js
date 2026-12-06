import { db } from "../../../../configs/db.server";
import { QuizAttempts } from "../../../../configs/schema";
import { desc, eq } from "drizzle-orm";
import { requireAuthenticatedUser } from "../../../../lib/auth";
import { sanitizeString, validateCourseId } from "../../../../lib/validation";
import { apiError, apiSuccess } from "../../../../lib/api-response";

export async function GET(req) {
  try {
    const user = await requireAuthenticatedUser();
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");

    let attempts = [];
    try {
      attempts = await db
        .select()
        .from(QuizAttempts)
        .where(eq(QuizAttempts.userId, user.userId))
        .orderBy(desc(QuizAttempts.createdAt));
    } catch {
      attempts = [];
    }

    const filtered = courseId
      ? attempts.filter((a) => a.courseId === courseId)
      : attempts;

    const weakTopicCounts = {};
    for (const attempt of filtered) {
      const list = Array.isArray(attempt.weakTopics) ? attempt.weakTopics : [];
      for (const wt of list) {
        weakTopicCounts[wt] = (weakTopicCounts[wt] || 0) + 1;
      }
    }

    const weakTopics = Object.entries(weakTopicCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([topic, count]) => ({ topic, count }));

    return apiSuccess({ attempts: filtered.slice(0, 25), weakTopics });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Quiz attempts GET error:", err?.message);
    return apiError("Failed to fetch quiz attempts", 500);
  }
}

export async function POST(req) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await req.json();

    const topic = sanitizeString(body.topic, 200);
    if (!topic) return apiError("Topic is required", 400);

    const score = Math.max(0, parseInt(body.score, 10) || 0);
    const totalQuestions = Math.max(1, parseInt(body.totalQuestions, 10) || 1);
    const difficulty = sanitizeString(body.difficulty, 40) || "Beginner";
    const courseId = body.courseId && validateCourseId(body.courseId) ? body.courseId : null;
    const chapterIndex =
      body.chapterIndex !== undefined && body.chapterIndex !== null
        ? Math.max(0, parseInt(body.chapterIndex, 10) || 0)
        : null;

    const weakTopics = Array.isArray(body.weakTopics)
      ? body.weakTopics.map((t) => sanitizeString(String(t), 120)).filter(Boolean).slice(0, 10)
      : [];
    const answers = Array.isArray(body.answers) ? body.answers.slice(0, 20) : [];

    const [saved] = await db
      .insert(QuizAttempts)
      .values({
        userId: user.userId,
        courseId,
        chapterIndex,
        topic,
        difficulty,
        score,
        totalQuestions,
        weakTopics,
        answers,
      })
      .returning();

    return apiSuccess({ attempt: saved }, 201);
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Quiz attempts POST error:", err?.message);
    return apiError("Failed to save quiz attempt", 500);
  }
}
