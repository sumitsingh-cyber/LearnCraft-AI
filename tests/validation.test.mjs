import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  validateCourseId,
  validateCourseUpdatePayload,
  validateQuizRequest,
  validateTutorRequest,
  validateYouTubeUrl,
  validateBase64Image,
} from "../lib/validation.js";

describe("Input validation", () => {
  it("validates course IDs safely", () => {
    assert.equal(validateCourseId("abc-123_XYZ"), true);
    assert.equal(validateCourseId("ab"), false);
    assert.equal(validateCourseId("bad/id;drop"), false);
    assert.equal(validateCourseId(""), false);
  });

  it("validates course update payloads", () => {
    assert.equal(validateCourseUpdatePayload({ courseOutput: { courseTitle: "Test" } }).ok, true);
    assert.equal(validateCourseUpdatePayload({ courseOutput: "string-not-object" }).ok, false);
    assert.equal(validateCourseUpdatePayload(null).ok, false);
  });

  it("normalizes quiz requests and bounds question counts", () => {
    const res = validateQuizRequest({
      topic: "React Hooks",
      difficulty: "Intermediate",
      number: 99,
      courseId: "course-123",
    });
    assert.equal(res.ok, true);
    assert.equal(res.data.number, 15);
    assert.equal(res.data.difficulty, "Intermediate");

    assert.equal(validateQuizRequest({ topic: "   " }).ok, false);
  });

  it("validates AI tutor requests", () => {
    const ok = validateTutorRequest({
      courseId: "course-1234",
      question: "How does useEffect work?",
      chapterIndex: 1,
      mode: "hint",
    });
    assert.equal(ok.ok, true);
    assert.equal(ok.data.mode, "hint");

    const invalid = validateTutorRequest({
      courseId: "bad",
      question: "",
    });
    assert.equal(invalid.ok, false);
  });

  it("extracts YouTube video IDs from URLs and rejects invalid URLs", () => {
    assert.equal(validateYouTubeUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ"), "dQw4w9WgXcQ");
    assert.equal(validateYouTubeUrl("https://youtu.be/dQw4w9WgXcQ"), "dQw4w9WgXcQ");
    assert.equal(validateYouTubeUrl("dQw4w9WgXcQ"), "dQw4w9WgXcQ");
    assert.equal(validateYouTubeUrl("https://example.com/not-youtube"), null);
  });

  it("validates base64 image uploads", () => {
    assert.equal(validateBase64Image("data:image/png;base64,iVBORw0KGgo=").ok, true);
    assert.equal(validateBase64Image("data:text/html;base64,PHNjcmlwdD4=").ok, false);
    assert.equal(validateBase64Image("not-base64").ok, false);
  });
});
