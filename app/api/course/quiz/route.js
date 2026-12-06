import { generateQuiz, safeParseJson } from "../../../../lib/groq";
import { requireAuthenticatedUser } from "../../../../lib/auth";
import { checkRateLimit } from "../../../../lib/rate-limit";
import { retrieveCourseContext } from "../../../../lib/rag";
import { validateQuizRequest } from "../../../../lib/validation";
import { apiError, apiSuccess } from "../../../../lib/api-response";

export async function POST(req) {
  try {
    const user = await requireAuthenticatedUser();
    const rate = checkRateLimit(user.userId, "quiz-generate", 20, 60_000);
    if (!rate.allowed) {
      return apiError(
        `Too many quiz requests. Try again in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const body = await req.json();
    const validation = validateQuizRequest(body);
    if (!validation.ok) {
      return apiError(validation.error, 400);
    }

    const { topic, difficulty, number, courseId, chapterIndex } = validation.data;

    let contextText = "";
    if (courseId) {
      const chunks = await retrieveCourseContext(courseId, topic, chapterIndex, 4);
      contextText = chunks.map((c) => c.content).join("\n\n");
    }

    const quizJson = await generateQuiz(topic, difficulty, number, contextText);
    const parsed = safeParseJson(quizJson, []);
    const questions = Array.isArray(parsed) ? parsed : parsed?.questions || [];

    const normalized = questions
      .filter((q) => q && q.question && Array.isArray(q.options) && q.options.length >= 2 && q.answer)
      .map((q) => ({
        question: String(q.question),
        options: q.options.map(String).slice(0, 4),
        answer: String(q.answer),
        explanation: q.explanation ? String(q.explanation) : "",
        subtopic: q.subtopic ? String(q.subtopic) : topic,
      }));

    if (normalized.length === 0) {
      return apiError("AI returned an invalid quiz format. Please retry.", 502);
    }

    return apiSuccess(normalized);
  } catch (error) {
    if (error?.status === 401) return apiError("Authentication required", 401);
    console.error("Quiz API Error:", error?.message);
    return apiError("Failed to generate quiz", 500);
  }
}
