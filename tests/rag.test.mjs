import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { tokenize, chunkText, buildChapterChunks } from "../lib/rag-core.js";

describe("Course-Grounded RAG utilities", () => {
  it("tokenizes text and removes stop words", () => {
    const tokens = tokenize("The quick brown fox jumps over the lazy database");
    assert.ok(tokens.includes("quick"));
    assert.ok(tokens.includes("database"));
    assert.ok(!tokens.includes("the"));
  });

  it("splits long text into overlapping chunks", () => {
    const longText = "Sentence one about TypeScript. ".repeat(60);
    const chunks = chunkText(longText, 300, 50);
    assert.ok(chunks.length > 2);
    chunks.forEach((c) => assert.ok(c.length <= 320));
  });

  it("builds structured RAG chunks from chapter JSON", () => {
    const rows = buildChapterChunks("course-abc", 0, {
      chapterName: "Intro to SQL",
      about: "Learn relational tables and queries.",
      fields: [
        {
          fieldName: "SELECT Statements",
          description: "Use SELECT to retrieve rows from PostgreSQL tables.",
          codeExample: "SELECT * FROM users;",
        },
      ],
    });

    assert.ok(rows.length >= 2);
    assert.equal(rows[0].courseId, "course-abc");
    assert.equal(rows[0].chapterTitle, "Intro to SQL");
    assert.ok(rows.some((r) => r.sectionTitle === "SELECT Statements"));
  });
});
