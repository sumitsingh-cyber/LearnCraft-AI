"use client";

import React from "react";
import YouTube from "react-youtube";
import ReactMarkdown from "react-markdown";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Download, RotateCcw } from "lucide-react";
import QuizCard from "./QuizCard";
import StudyAndTutorPanel from "./StudyAndTutorPanel";
import { Button } from "../../../../../components/button";
import { downloadNotesAsPdf } from "../../../../../lib/pdfNotes";

export default function ChapterContent({
  chapter,
  courseId,
  chapterIndex = 0,
  totalChapters = 1,
  isCompleted = false,
  isOwner = false,
  regenerating = false,
  onToggleComplete,
  onPrev,
  onNext,
  onRegenerateChapter,
}) {
  const opts = {
    height: "100%",
    width: "100%",
    playerVars: { autoplay: 0 },
  };

  if (!chapter) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center min-h-[50vh]">
        <p className="text-muted-foreground font-medium">
          Select a chapter from the syllabus to begin learning.
        </p>
      </div>
    );
  }

  const chapterTitle =
    chapter?.chapterName || chapter?.ChapterName || chapter?.chapterTitle || `Chapter ${chapterIndex + 1}`;
  const sections = chapter?.fields || chapter?.details || chapter?.chapters || [];

  const handleDownloadPdf = () => {
    const pdfSections = (Array.isArray(sections) ? sections : []).map((s, idx) => ({
      title: s?.fieldName || s?.chapterTitle || s?.name || `Section ${idx + 1}`,
      description: s?.description || "",
      codeExample: s?.codeExample || "",
    }));
    downloadNotesAsPdf({
      title: chapterTitle,
      subtitle: [chapter?.about, chapter?.duration ? `Duration: ${chapter.duration}` : ""]
        .filter(Boolean)
        .join("  •  "),
      sections: pdfSections,
      filename: `${chapterTitle}-notes.pdf`,
    });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto w-full pb-12">
      {/* Header */}
      <div className="border-b border-border pb-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-300">
            Lesson {chapterIndex + 1} of {totalChapters}
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPdf}
              className="border-purple-500/40 hover:bg-purple-500/10"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Download Notes PDF
            </Button>
            {isOwner && onRegenerateChapter && (
              <Button
                variant="outline"
                size="sm"
                disabled={regenerating}
                onClick={onRegenerateChapter}
              >
                <RotateCcw className={`w-3.5 h-3.5 mr-1.5 ${regenerating ? "animate-spin" : ""}`} />
                {regenerating ? "Regenerating..." : "Regenerate Lesson"}
              </Button>
            )}

            <Button
              size="sm"
              variant={isCompleted ? "outline" : "default"}
              onClick={onToggleComplete}
              className={
                isCompleted
                  ? "border-emerald-500/50 text-emerald-500"
                  : "bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
              }
            >
              <CheckCircle2 className="w-4 h-4 mr-1.5" />
              {isCompleted ? "Completed" : "Mark Complete"}
            </Button>
          </div>
        </div>

        <h1 className="font-extrabold text-2xl sm:text-4xl tracking-tight">{chapterTitle}</h1>
        {chapter?.about && (
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            {chapter.about}
          </p>
        )}
        <div className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
          <Clock className="w-3.5 h-3.5 text-indigo-500" />
          <span>{chapter?.duration || "15 mins"}</span>
        </div>
      </div>

      {/* Video Player */}
      {chapter?.videoId && (
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-border shadow-lg bg-black">
          <YouTube
            videoId={chapter.videoId}
            opts={opts}
            className="absolute inset-0 w-full h-full"
          />
        </div>
      )}

      {/* Structured Sections */}
      <div className="space-y-5">
        {Array.isArray(sections) && sections.length > 0 ? (
          sections.map((section, index) => (
            <section key={index} className="glass rounded-2xl p-6 space-y-4">
              <h2 className="font-bold text-lg sm:text-xl">
                {section?.fieldName || section?.chapterTitle || section?.name || `Section ${index + 1}`}
              </h2>

              {section?.description && (
                <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none leading-relaxed">
                  <ReactMarkdown>{section.description}</ReactMarkdown>
                </div>
              )}

              {section?.videoId && (
                <div className="relative w-full aspect-video max-w-2xl rounded-xl overflow-hidden border border-border shadow-md bg-black">
                  <YouTube
                    videoId={section.videoId}
                    opts={opts}
                    className="absolute inset-0 w-full h-full"
                  />
                </div>
              )}

              {section?.codeExample && (
                <div className="p-4 bg-slate-950 text-emerald-300 border border-slate-800 rounded-xl overflow-x-auto">
                  <pre className="font-mono text-xs sm:text-sm leading-relaxed">
                    <code>{section.codeExample}</code>
                  </pre>
                </div>
              )}
            </section>
          ))
        ) : (
          <div className="glass rounded-2xl p-8 text-center text-sm text-muted-foreground">
            Detailed sections have not been generated for this lesson yet.
          </div>
        )}
      </div>

      {/* AI Tutor, Study Assistant & Personal Notes */}
      <StudyAndTutorPanel
        courseId={courseId}
        chapterIndex={chapterIndex}
        chapterTitle={chapterTitle}
      />

      {/* Adaptive Quiz */}
      <QuizCard chapter={chapter} courseId={courseId} chapterIndex={chapterIndex} />

      {/* Lesson Navigation */}
      <div className="flex items-center justify-between pt-4 border-t border-border">
        <Button variant="outline" onClick={onPrev} disabled={chapterIndex === 0}>
          <ChevronLeft className="w-4 h-4 mr-1.5" />
          Previous Lesson
        </Button>
        <Button
          variant="outline"
          onClick={onNext}
          disabled={chapterIndex >= totalChapters - 1}
        >
          Next Lesson
          <ChevronRight className="w-4 h-4 ml-1.5" />
        </Button>
      </div>
    </div>
  );
}
