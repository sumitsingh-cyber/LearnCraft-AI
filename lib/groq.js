import "server-only";
import Groq from "groq-sdk";

const PRIMARY_MODEL = "openai/gpt-oss-120b";
const FALLBACK_MODEL = "openai/gpt-oss-20b";

let groqClient;

function getGroqClient() {
  if (groqClient) return groqClient;

  // GROQ_API_KEY is the server-only variable. Keep the public-prefixed name
  // as a migration fallback for existing deployments.
  const apiKey = (process.env.GROQ_API_KEY || process.env.NEXT_PUBLIC_GROQ_API_KEY)
    ?.replace(/^['"]|['"]$/g, "");

  if (!apiKey) {
    const error = new Error("GROQ_API_KEY is not configured.");
    error.code = "MISSING_GROQ_API_KEY";
    throw error;
  }

  groqClient = new Groq({ apiKey });
  return groqClient;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Call Groq with bounded retries and a supported model fallback. */
export async function callGroqWithRetry(options, maxRetries = 3) {
  const groq = getGroqClient();
  let delay = 1000;

  for (let attempt = 1; attempt <= maxRetries; attempt += 1) {
    try {
      return await groq.chat.completions.create(options);
    } catch (error) {
      const isRateLimit = error.status === 429;
      const isTransient = isRateLimit || error.status >= 500 || !error.status;

      if (isTransient && attempt < maxRetries) {
        console.warn(`Groq request failed (status ${error.status || "network"}); retrying in ${delay}ms.`);
        await wait(delay);
        delay *= 2;
        continue;
      }

      // A 404 can mean the configured model is no longer available. A 429
      // may be model-specific, so try the smaller production model once.
      const canFallback = options.model === PRIMARY_MODEL && (isRateLimit || error.status === 404);
      if (canFallback) {
        console.warn(`Groq ${PRIMARY_MODEL} unavailable; trying ${FALLBACK_MODEL}.`);
        return groq.chat.completions.create({ ...options, model: FALLBACK_MODEL });
      }

      throw error;
    }
  }
}

function cleanJsonResponse(content) {
  return content.replace(/^```(?:json)?\s*|\s*```$/gi, "").trim();
}

export async function generateCourseLayout(prompt) {
  try {
    const chatCompletion = await callGroqWithRetry({
      messages: [
        {
          role: "system",
          content: "You generate educational course outlines. Return a JSON object with a courseTitle string and a chapters array. Each chapter must have chapterName, about, and duration strings.",
        },
        { role: "user", content: prompt },
      ],
      model: PRIMARY_MODEL,
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_completion_tokens: 8192,
    });

    const content = chatCompletion.choices[0]?.message?.content || "";
    if (!content) throw new Error("Groq returned an empty course outline.");
    return cleanJsonResponse(content);
  } catch (error) {
    console.error("Groq course layout request failed:", error);
    throw error;
  }
}

export async function generateQuiz(topic, difficulty, numberOfQuestions = 10) {
  const prompt = `Generate ${numberOfQuestions} multiple-choice questions for a quiz on "${topic}" with difficulty "${difficulty}". Return ONLY a JSON array of objects with question, options (four strings), and answer fields. Do not include markdown.`;

  try {
    const chatCompletion = await callGroqWithRetry({
      messages: [
        {
          role: "system",
          content: "You generate educational quizzes. Return only valid JSON matching the requested shape.",
        },
        { role: "user", content: prompt },
      ],
      model: PRIMARY_MODEL,
      temperature: 0.5,
      max_completion_tokens: 4096,
    });

    const content = chatCompletion.choices[0]?.message?.content || "[]";
    return cleanJsonResponse(content);
  } catch (error) {
    console.error("Groq quiz generation failed:", error);
    throw error;
  }
}

export async function generateChapterContent(chapterName) {
  const prompt = `Explain the topic "${chapterName}" in detail as a tutorial. Return only a JSON object with this shape: { "chapterName": "string", "about": "string", "fields": [{ "fieldName": "string", "description": "string", "codeExample": "string" }] }.`;

  try {
    const chatCompletion = await callGroqWithRetry({
      messages: [
        {
          role: "system",
          content: "You generate detailed educational tutorials. Return only valid JSON matching the requested shape.",
        },
        { role: "user", content: prompt },
      ],
      model: PRIMARY_MODEL,
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_completion_tokens: 8192,
    });

    const content = chatCompletion.choices[0]?.message?.content || "{}";
    return cleanJsonResponse(content);
  } catch (error) {
    console.error("Groq chapter generation failed:", error);
    throw error;
  }
}
