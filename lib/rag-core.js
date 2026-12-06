const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has", "he",
  "in", "is", "it", "its", "of", "on", "that", "the", "to", "was", "were",
  "will", "with", "what", "when", "where", "which", "who", "why", "how",
  "this", "these", "those", "can", "could", "should", "would", "do", "does",
]);

/**
 * Normalize and tokenize text into meaningful lowercase keywords.
 */
export function tokenize(text) {
  if (!text || typeof text !== "string") return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));
}

/**
 * Split long text into overlapping chunks suitable for retrieval.
 */
export function chunkText(text, maxChars = 900, overlapChars = 120) {
  if (!text || typeof text !== "string") return [];
  const cleaned = text.trim();
  if (!cleaned) return [];
  if (cleaned.length <= maxChars) return [cleaned];

  const chunks = [];
  let start = 0;
  while (start < cleaned.length) {
    let end = Math.min(cleaned.length, start + maxChars);
    if (end < cleaned.length) {
      const lastBreak = Math.max(
        cleaned.lastIndexOf("\n", end),
        cleaned.lastIndexOf(". ", end)
      );
      if (lastBreak > start + Math.floor(maxChars * 0.5)) {
        end = lastBreak + 1;
      }
    }
    const slice = cleaned.slice(start, end).trim();
    if (slice) chunks.push(slice);
    if (end >= cleaned.length) break;
    start = Math.max(0, end - overlapChars);
  }
  return chunks;
}

/**
 * Build structured RAG chunks from a chapter's JSON content.
 */
export function buildChapterChunks(courseId, chapterIndex, chapterContent) {
  const contentObj =
    typeof chapterContent === "string"
      ? JSON.parse(chapterContent || "{}")
      : chapterContent || {};

  const chapterTitle =
    contentObj.chapterName ||
    contentObj.ChapterName ||
    contentObj.chapterTitle ||
    `Chapter ${chapterIndex + 1}`;

  const sections = [];
  if (contentObj.about) {
    sections.push({
      sectionTitle: "Overview",
      text: `${chapterTitle}: ${contentObj.about}`,
    });
  }

  const items =
    contentObj.fields || contentObj.details || contentObj.chapters || [];
  if (Array.isArray(items)) {
    items.forEach((item, idx) => {
      const title =
        item.fieldName ||
        item.chapterTitle ||
        item.chapterName ||
        `Section ${idx + 1}`;
      const parts = [title];
      if (item.description) parts.push(item.description);
      if (item.codeExample) parts.push(`Code example:\n${item.codeExample}`);
      sections.push({
        sectionTitle: title,
        text: parts.join("\n\n"),
      });
    });
  }

  const rows = [];
  let chunkCounter = 0;
  for (const sec of sections) {
    const pieces = chunkText(sec.text);
    for (const piece of pieces) {
      const tokens = Array.from(new Set(tokenize(`${chapterTitle} ${sec.sectionTitle} ${piece}`)));
      rows.push({
        courseId,
        chapterIndex,
        chapterTitle,
        sectionTitle: sec.sectionTitle,
        chunkIndex: chunkCounter++,
        content: piece,
        keywords: tokens.join(" "),
      });
    }
  }
  return rows;
}
