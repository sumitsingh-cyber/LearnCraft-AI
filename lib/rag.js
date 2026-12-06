import "server-only";
import { db } from "../configs/db.server";
import { CourseChunks } from "../configs/schema";
import { eq } from "drizzle-orm";
import { tokenize, chunkText, buildChapterChunks } from "./rag-core";

export { tokenize, chunkText, buildChapterChunks };

/**
 * Ingest all chapters of a course into PostgreSQL course_chunks table.
 */
export async function ingestCourseChunks(courseId, chaptersWithIndex) {
  if (!courseId || !Array.isArray(chaptersWithIndex)) return 0;

  try {
    await db.delete(CourseChunks).where(eq(CourseChunks.courseId, courseId));

    const allRows = [];
    for (const item of chaptersWithIndex) {
      const rows = buildChapterChunks(courseId, item.chapterIndex ?? 0, item.content);
      allRows.push(...rows);
    }

    if (allRows.length > 0) {
      await db.insert(CourseChunks).values(allRows);
    }
    return allRows.length;
  } catch (error) {
    console.warn("RAG ingestion skipped/failed (table may not be migrated yet):", error?.message);
    return 0;
  }
}

/**
 * Retrieve top-K relevant chunks strictly scoped to the authorized courseId.
 */
export async function retrieveCourseContext(
  courseId,
  query,
  preferredChapterIndex = null,
  topK = 5
) {
  if (!courseId) return [];

  let rows = [];
  try {
    rows = await db
      .select()
      .from(CourseChunks)
      .where(eq(CourseChunks.courseId, courseId));
  } catch (error) {
    console.warn("RAG retrieval fallback (course_chunks unavailable):", error?.message);
    return [];
  }

  if (!rows || rows.length === 0) return [];

  const queryTokens = tokenize(query);

  const scored = rows.map((row) => {
    const chunkTokens = new Set((row.keywords || "").split(/\s+/).filter(Boolean));
    let overlap = 0;
    for (const t of queryTokens) {
      if (chunkTokens.has(t)) overlap += 2;
      else if (row.content.toLowerCase().includes(t)) overlap += 1;
    }

    const chapterBoost =
      preferredChapterIndex !== null && row.chapterIndex === preferredChapterIndex
        ? 2.5
        : 0;

    return {
      ...row,
      score: overlap + chapterBoost,
    };
  });

  scored.sort((a, b) => b.score - a.score || a.chapterIndex - b.chapterIndex);

  return scored.slice(0, topK).map((c) => ({
    chapterIndex: c.chapterIndex,
    chapterTitle: c.chapterTitle,
    sectionTitle: c.sectionTitle,
    content: c.content,
    score: c.score,
  }));
}
