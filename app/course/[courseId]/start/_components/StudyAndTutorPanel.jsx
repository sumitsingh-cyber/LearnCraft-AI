"use client";

import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  Bot,
  BookMarked,
  FileText,
  Layers,
  Loader2,
  Save,
  Send,
  Sparkles,
} from "lucide-react";
import { Button } from "../../../../../components/button";
import { Input } from "../../../../../components/input";
import { Textarea } from "../../../../../components/textarea";
import { useToast } from "../../../../../components/Toast";

export default function StudyAndTutorPanel({ courseId, chapterIndex, chapterTitle }) {
  const { toast } = useToast();
  const [tab, setTab] = useState("tutor");

  // Tutor state
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [tutorMode, setTutorMode] = useState("explain");
  const [tutorLoading, setTutorLoading] = useState(false);

  // Study assistant state
  const [artifacts, setArtifacts] = useState([]);
  const [studyLoading, setStudyLoading] = useState(false);
  const [flippedCards, setFlippedCards] = useState({});

  // Personal notes state
  const [noteText, setNoteText] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    if (!courseId) return;
    fetch(`/api/tutor?courseId=${encodeURIComponent(courseId)}&chapterIndex=${chapterIndex}`)
      .then((res) => (res.ok ? res.json() : { messages: [] }))
      .then((data) => setMessages(data.messages || []))
      .catch(() => setMessages([]));

    fetch(`/api/study-assistant?courseId=${encodeURIComponent(courseId)}&chapterIndex=${chapterIndex}`)
      .then((res) => (res.ok ? res.json() : { artifacts: [] }))
      .then((data) => {
        const list = data.artifacts || [];
        setArtifacts(list);
        const existingNote = list.find((a) => a.type === "note");
        setNoteText(existingNote?.content || "");
      })
      .catch(() => setArtifacts([]));
  }, [courseId, chapterIndex]);

  const askTutor = async (e) => {
    e?.preventDefault();
    if (!question.trim() || tutorLoading) return;
    const userMsg = question.trim();
    setQuestion("");
    setMessages((prev) => [...prev, { role: "user", message: userMsg }]);
    setTutorLoading(true);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          chapterIndex,
          question: userMsg,
          mode: tutorMode,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Tutor request failed");

      setMessages((prev) => [
        ...prev,
        { role: "assistant", message: data.reply, sources: data.sources || [] },
      ]);
    } catch (err) {
      toast({ title: "AI Tutor error", description: err.message, variant: "error" });
    } finally {
      setTutorLoading(false);
    }
  };

  const generateStudyTool = async (action) => {
    setStudyLoading(true);
    try {
      const res = await fetch("/api/study-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseId, chapterIndex, action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate study material");
      if (data.artifact) {
        setArtifacts((prev) => [data.artifact, ...prev]);
      }
      toast({ title: "Study material ready", variant: "success" });
    } catch (err) {
      toast({ title: "Study assistant error", description: err.message, variant: "error" });
    } finally {
      setStudyLoading(false);
    }
  };

  const saveNote = async () => {
    setSavingNote(true);
    try {
      const res = await fetch("/api/study-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          chapterIndex,
          action: "save_note",
          content: noteText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save note");
      toast({ title: "Personal note saved", variant: "success" });
    } catch (err) {
      toast({ title: "Save failed", description: err.message, variant: "error" });
    } finally {
      setSavingNote(false);
    }
  };

  const latestFlashcardsArtifact = artifacts.find((a) => a.type === "flashcards");
  let flashcards = [];
  if (latestFlashcardsArtifact) {
    try {
      flashcards = JSON.parse(latestFlashcardsArtifact.content);
    } catch {
      flashcards = [];
    }
  }
  const markdownArtifacts = artifacts.filter(
    (a) => a.type === "summary" || a.type === "revision_notes" || a.type === "practice_questions"
  );

  return (
    <div className="glass rounded-2xl p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="flex items-center gap-2">
          {[
            { id: "tutor", label: "AI Tutor", icon: Bot },
            { id: "study", label: "Study Assistant", icon: Layers },
            { id: "notes", label: "My Notes", icon: FileText },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-muted/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-muted-foreground truncate max-w-[220px]">
          Lesson: {chapterTitle}
        </span>
      </div>

      {/* AI Personal Tutor Tab */}
      {tab === "tutor" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted-foreground font-medium">Mode:</span>
            {[
              { id: "explain", label: "Explain" },
              { id: "hint", label: "Step-by-Step Hint" },
              { id: "quiz_me", label: "Quiz Me" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setTutorMode(m.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                  tutorMode === m.id
                    ? "border-indigo-500 bg-indigo-500/15 text-indigo-500 dark:text-indigo-300"
                    : "border-border text-muted-foreground"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="h-72 overflow-y-auto space-y-3 p-3.5 rounded-xl bg-muted/30 border border-border">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs text-muted-foreground px-4">
                <Bot className="w-8 h-8 text-indigo-500 mb-2 opacity-80" />
                <p className="font-medium text-foreground">Ask your Course-Grounded AI Tutor</p>
                <p className="mt-1">
                  Questions are answered using this lesson&apos;s indexed content with source citations.
                </p>
              </div>
            ) : (
              messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3.5 rounded-xl text-sm ${
                    m.role === "user"
                      ? "bg-indigo-600 text-white ml-8"
                      : "bg-card border border-border mr-4"
                  }`}
                >
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown>{m.message}</ReactMarkdown>
                  </div>
                  {Array.isArray(m.sources) && m.sources.length > 0 && (
                    <div className="mt-2 pt-2 border-t border-border/60 flex flex-wrap gap-1.5">
                      {m.sources.map((s) => (
                        <span
                          key={s.index}
                          className="text-[10px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 dark:text-indigo-300"
                        >
                          Source {s.index}: {s.sectionTitle || s.chapterTitle}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
            {tutorLoading && (
              <div className="flex items-center gap-2 text-xs text-muted-foreground p-2">
                <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
                Searching lesson material...
              </div>
            )}
          </div>

          <form onSubmit={askTutor} className="flex gap-2">
            <Input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question about this lesson..."
              aria-label="Ask AI Personal Tutor"
            />
            <Button type="submit" disabled={tutorLoading || !question.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      )}

      {/* AI Study Assistant Tab */}
      {tab === "study" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "summary", label: "Summarize Lesson" },
              { id: "flashcards", label: "Generate Flashcards" },
              { id: "revision_notes", label: "Revision Notes" },
              { id: "practice_questions", label: "Practice Exercises" },
            ].map((btn) => (
              <Button
                key={btn.id}
                size="sm"
                variant="outline"
                disabled={studyLoading}
                onClick={() => generateStudyTool(btn.id)}
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-indigo-500" />
                {btn.label}
              </Button>
            ))}
          </div>

          {studyLoading && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground py-4">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
              Generating study material...
            </div>
          )}

          {Array.isArray(flashcards) && flashcards.length > 0 && (
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-500 flex items-center gap-1.5">
                <BookMarked className="w-3.5 h-3.5" />
                Interactive Flashcards (Click to flip)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {flashcards.map((card, idx) => {
                  const flipped = Boolean(flippedCards[idx]);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setFlippedCards((p) => ({ ...p, [idx]: !p[idx] }))
                      }
                      className="p-4 rounded-xl bg-card border border-border text-left hover:border-indigo-500/40 transition-colors min-h-[100px] flex flex-col justify-between"
                    >
                      <span className="text-[10px] font-bold uppercase text-indigo-500">
                        {flipped ? "Answer" : `Card ${idx + 1} • Question`}
                      </span>
                      <p className="text-sm font-medium mt-1.5">
                        {flipped ? card.back : card.front}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {markdownArtifacts.map((art) => (
            <div key={art.id} className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
              <h4 className="font-bold text-sm capitalize">
                {art.title || art.type.replace("_", " ")}
              </h4>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <ReactMarkdown>{art.content}</ReactMarkdown>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Personal Notes Tab */}
      {tab === "notes" && (
        <div className="space-y-3">
          <Textarea
            rows={7}
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Write your personal takeaways, code snippets, or questions for this lesson..."
            aria-label="Personal lesson notes"
          />
          <div className="flex justify-end">
            <Button onClick={saveNote} disabled={savingNote} size="sm">
              <Save className="w-4 h-4 mr-1.5" />
              {savingNote ? "Saving..." : "Save Notes"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
