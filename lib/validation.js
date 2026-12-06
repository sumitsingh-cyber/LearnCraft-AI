/**
 * Lightweight, zero-dependency server-side input validators.
 */

export function sanitizeString(value, maxLength = 500) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export function validateCourseId(courseId) {
  if (typeof courseId !== "string") return false;
  const trimmed = courseId.trim();
  return trimmed.length >= 4 && trimmed.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(trimmed);
}

export function validateCourseUpdatePayload(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body" };
  }
  const { courseOutput } = body;
  if (!courseOutput || typeof courseOutput !== "object") {
    return { ok: false, error: "courseOutput must be a valid object" };
  }

  const serialized = JSON.stringify(courseOutput);
  if (serialized.length > 200_000) {
    return { ok: false, error: "courseOutput exceeds maximum allowed size" };
  }

  return { ok: true, data: { courseOutput } };
}

export function validateQuizRequest(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body" };
  }
  const topic = sanitizeString(body.topic, 200);
  if (!topic) {
    return { ok: false, error: "Topic is required" };
  }
  const allowedDifficulties = new Set(["Beginner", "Intermediate", "Advanced"]);
  const difficulty = allowedDifficulties.has(body.difficulty) ? body.difficulty : "Beginner";
  const number = Math.min(Math.max(parseInt(body.number, 10) || 5, 3), 15);
  const courseId = body.courseId && validateCourseId(body.courseId) ? body.courseId : null;
  const chapterIndex =
    body.chapterIndex !== undefined && body.chapterIndex !== null
      ? Math.max(0, parseInt(body.chapterIndex, 10) || 0)
      : null;

  return {
    ok: true,
    data: { topic, difficulty, number, courseId, chapterIndex },
  };
}

export function validateTutorRequest(body) {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request body" };
  }
  const courseId = sanitizeString(body.courseId, 128);
  if (!validateCourseId(courseId)) {
    return { ok: false, error: "Valid courseId is required" };
  }
  const question = sanitizeString(body.question, 2000);
  if (!question) {
    return { ok: false, error: "Question is required" };
  }
  const chapterIndex = Math.max(0, parseInt(body.chapterIndex, 10) || 0);
  const allowedModes = new Set(["explain", "hint", "quiz_me"]);
  const mode = allowedModes.has(body.mode) ? body.mode : "explain";

  return {
    ok: true,
    data: { courseId, question, chapterIndex, mode },
  };
}

export function validateYouTubeUrl(url) {
  if (typeof url !== "string") return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (match) return match[1];
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  return null;
}

export function validateBase64Image(fileBase64) {
  if (typeof fileBase64 !== "string") {
    return { ok: false, error: "Image payload must be a base64 data URI" };
  }
  const match = fileBase64.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i);
  if (!match) {
    return { ok: false, error: "Only PNG, JPG, WEBP, or GIF images are allowed" };
  }
  // ~5 MB base64 limit
  if (fileBase64.length > 7_000_000) {
    return { ok: false, error: "Image exceeds 5MB size limit" };
  }
  return { ok: true, mime: match[1].toLowerCase() };
}
