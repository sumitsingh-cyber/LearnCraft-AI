import { db } from "../../../configs/db.server";
import { StudyArtifacts, Chapters } from "../../../configs/schema";
import { and, desc, eq } from "drizzle-orm";
import { requireAuthenticatedUser, getAuthorizedCourse } from "../../../lib/auth";
import { checkRateLimit } from "../../../lib/rate-limit";
import { generateStudyArtifact, safeParseJson } from "../../../lib/groq";
import { validateCourseId, sanitizeString } from "../../../lib/validation";
import { apiError, apiSuccess } from "../../../lib/api-response";

export async function GET(req) {
  try {
    const user = await requireAuthenticatedUser();
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId") || "";
    const chapterIndex = Math.max(0, parseInt(searchParams.get("chapterIndex") || "0", 10) || 0);

    if (!validateCourseId(courseId)) {
      return apiError("Valid courseId is required", 400);
    }

    const { status, error } = await getAuthorizedCourse(courseId, user, { allowPublished: true });
    if (error) return apiError(error, status);

    let artifacts = [];
    try {
      artifacts = await db
        .select()
        .from(StudyArtifacts)
        .where(
          and(
            eq(StudyArtifacts.userId, user.userId),
            eq(StudyArtifacts.courseId, courseId),
            eq(StudyArtifacts.chapterIndex, chapterIndex)
          )
        )
        .orderBy(desc(StudyArtifacts.updatedAt));
    } catch {
      artifacts = [];
    }

    return apiSuccess({ artifacts });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Study assistant GET error:", err?.message);
    return apiError("Failed to load study artifacts", 500);
  }
}

export async function POST(req) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await req.json();
    const courseId = sanitizeString(body.courseId, 128);
    const chapterIndex = Math.max(0, parseInt(body.chapterIndex, 10) || 0);
    const action = sanitizeString(body.action, 40);

    if (!validateCourseId(courseId)) {
      return apiError("Valid courseId is required", 400);
    }

    const { course, status, error } = await getAuthorizedCourse(courseId, user, {
      allowPublished: true,
    });
    if (error || !course) return apiError(error || "Course not found", status);

    // Save custom personal note
    if (action === "save_note") {
      const noteContent = sanitizeString(body.content, 20_000);
      const title = sanitizeString(body.title, 200) || `Lesson ${chapterIndex + 1} Notes`;

      const existing = await db
        .select()
        .from(StudyArtifacts)
        .where(
          and(
            eq(StudyArtifacts.userId, user.userId),
            eq(StudyArtifacts.courseId, courseId),
            eq(StudyArtifacts.chapterIndex, chapterIndex),
            eq(StudyArtifacts.type, "note")
          )
        );

      let saved;
      if (existing.length > 0) {
        [saved] = await db
          .update(StudyArtifacts)
          .set({ content: noteContent, title, updatedAt: new Date() })
          .where(eq(StudyArtifacts.id, existing[0].id))
          .returning();
      } else {
        [saved] = await db
          .insert(StudyArtifacts)
          .values({
            userId: user.userId,
            courseId,
            chapterIndex,
            type: "note",
            title,
            content: noteContent,
          })
          .returning();
      }
      return apiSuccess({ artifact: saved });
    }

    // AI generation modes
    const allowedModes = new Set(["summary", "flashcards", "revision_notes", "practice_questions"]);
    if (!allowedModes.has(action)) {
      return apiError("Invalid study assistant action", 400);
    }

    const rate = checkRateLimit(user.userId, "study-assistant", 20, 60_000);
    if (!rate.allowed) {
      return apiError(`Rate limit reached. Try again in ${rate.retryAfterSeconds}s.`, 429);
    }

    const chapterRows = await db
      .select()
      .from(Chapters)
      .where(and(eq(Chapters.courseId, courseId), eq(Chapters.chapterIndex, chapterIndex)));

    const chapterData = chapterRows[0]
      ? safeParseJson(chapterRows[0].content, {})
      : {};
    const parsedCourse = safeParseJson(course.courseOutput, {});
    const layoutChapter = (parsedCourse.chapters || parsedCourse.Chapters || [])[chapterIndex] || {};

    const chapterTitle =
      chapterData.chapterName ||
      layoutChapter.chapterName ||
      `Chapter ${chapterIndex + 1}`;

    const sections = [
      chapterData.about || layoutChapter.about || "",
      ...(chapterData.fields || chapterData.details || []).map(
        (f) => `${f.fieldName || ""}\n${f.description || ""}\n${f.codeExample || ""}`
      ),
    ]
      .filter(Boolean)
      .join("\n\n");

    const generated = await generateStudyArtifact({
      mode: action,
      chapterTitle,
      contentText: sections || chapterTitle,
    });

    const serialized =
      typeof generated === "string" ? generated : JSON.stringify(generated);

    const [saved] = await db
      .insert(StudyArtifacts)
      .values({
        userId: user.userId,
        courseId,
        chapterIndex,
        type: action,
        title: `${chapterTitle} — ${action.replace("_", " ")}`,
        content: serialized,
      })
      .returning();

    return apiSuccess({ artifact: saved, result: generated });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Study assistant POST error:", err?.message);
    return apiError("Failed to process study assistant request", 500);
  }
}
