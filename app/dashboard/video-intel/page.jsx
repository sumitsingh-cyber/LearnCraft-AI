"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import { Clock, Download, FileText, Loader2, Sparkles, Tag, Video } from "lucide-react";
import { Button } from "../../../components/button";
import { Input } from "../../../components/input";
import { useToast } from "../../../components/Toast";
import { downloadNotesAsPdf } from "../../../lib/pdfNotes";

export default function VideoIntelligence() {
  const { toast } = useToast();
  const [videoUrl, setVideoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [selectedAnswers, setSelectedAnswers] = useState({});

  const handleGenerate = async (e) => {
    e?.preventDefault();
    if (!videoUrl.trim()) return;
    setLoading(true);
    setResult(null);
    setSelectedAnswers({});

    try {
      const response = await fetch("/api/course/video-intel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoUrl }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to analyze video");

      setResult(data);
      toast({
        title: "Video analyzed",
        description: "Summary, study notes, and practice quiz are ready.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Video Intelligence error",
        description: err.message,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="glass p-6 sm:p-8 rounded-3xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white">
            <Video className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Video Intelligence AI
            </h1>
            <p className="text-sm text-muted-foreground">
              Extract real YouTube transcripts into structured study notes, topics, and MCQs.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="mt-6 flex flex-col sm:flex-row gap-3">
          <Input
            type="text"
            placeholder="Paste a YouTube URL (e.g., https://www.youtube.com/watch?v=...)"
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            aria-label="YouTube video URL"
            className="flex-1 h-11"
          />
          <Button
            type="submit"
            disabled={loading || !videoUrl.trim()}
            className="h-11 px-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 mr-2" />
                Analyze Video
              </>
            )}
          </Button>
        </form>
      </div>

      {result && (
        <div className="space-y-6">
          {/* Video Metadata & Summary */}
          <div className="glass p-6 rounded-2xl space-y-4">
            {result.metadata?.title && (
              <div className="border-b border-border pb-4">
                <h2 className="text-xl font-bold">{result.metadata.title}</h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Channel: {result.metadata.channelTitle}
                </p>
              </div>
            )}

            {result.summary && (
              <div>
                <h3 className="font-bold text-base mb-2">Executive Summary</h3>
                <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                  {result.summary}
                </p>
              </div>
            )}

            {result.topics?.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {result.topics.map((topic, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-300"
                  >
                    <Tag className="w-3 h-3" />
                    {topic}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Timestamped Highlights (only when real offsets exist) */}
          {result.timestamps?.length > 0 && (
            <div className="glass p-6 rounded-2xl">
              <h3 className="font-bold text-base mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-indigo-500" />
                Key Moments
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {result.timestamps.map((ts, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-muted/50 border border-border">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-600 text-white">
                        {ts.time}
                      </span>
                      <span className="font-semibold text-sm">{ts.label}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">{ts.insight}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Study Notes */}
          {result.studyMaterial && (
            <div className="glass p-6 rounded-2xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <FileText className="w-4 h-4 text-purple-400" />
                  Structured Study Notes
                </h3>
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    downloadNotesAsPdf({
                      title: result.metadata?.title || "Video Intelligence Notes",
                      subtitle: `Source: ${videoUrl}`,
                      rawText: [result.summary, result.studyMaterial].filter(Boolean).join("\n\n"),
                      filename: "video-intel-notes.pdf",
                    })
                  }
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white"
                >
                  <Download className="w-4 h-4 mr-1.5" />
                  Download Notes PDF
                </Button>
              </div>
              <div className="prose prose-sm dark:prose-invert max-w-none leading-relaxed">
                <ReactMarkdown>{result.studyMaterial}</ReactMarkdown>
              </div>
            </div>
          )}

          {/* Video-Based Quiz */}
          {result.mcqs?.length > 0 && (
            <div className="glass p-6 rounded-2xl space-y-5">
              <h3 className="font-bold text-lg">Video Knowledge Check</h3>
              {result.mcqs.map((q, qIdx) => {
                const chosen = selectedAnswers[qIdx];
                return (
                  <div key={qIdx} className="p-4 rounded-xl bg-muted/40 border border-border space-y-3">
                    <p className="font-semibold text-sm">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options?.map((opt, oIdx) => {
                        const isSelected = chosen === opt;
                        const isCorrect = opt === q.answer;
                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [qIdx]: opt }))
                            }
                            className={`text-left p-3 rounded-xl border text-xs sm:text-sm transition-colors ${
                              chosen
                                ? isCorrect
                                  ? "bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-300"
                                  : isSelected
                                  ? "bg-rose-500/15 border-rose-500 text-rose-600 dark:text-rose-300"
                                  : "border-border opacity-70"
                                : "border-border hover:bg-accent"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {chosen && q.explanation && (
                      <p className="text-xs text-muted-foreground bg-card p-3 rounded-lg border border-border">
                        {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Raw Transcript */}
          <details className="glass p-5 rounded-2xl">
            <summary className="cursor-pointer font-semibold text-sm">
              View Full Extracted Transcript
            </summary>
            <p className="mt-3 text-xs text-muted-foreground leading-relaxed max-h-64 overflow-y-auto whitespace-pre-wrap">
              {result.transcription}
            </p>
          </details>
        </div>
      )}
    </div>
  );
}
