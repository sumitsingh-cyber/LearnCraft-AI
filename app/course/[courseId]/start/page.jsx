"use client";

import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { CheckCircle2, Maximize2, Minimize2, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import ChapterListCard from "./_components/ChapterListCard";
import ChapterContent from "./_components/ChapterContent";
import { Progress } from "../../../../components/progress";
import { ThemeToggle } from "../../../../components/ThemeToggle";
import { useToast } from "../../../../components/Toast";

export default function CourseStart({ params }) {
  const { courseId } = use(params);
  const { toast } = useToast();

  const [course, setCourse] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [completedChapters, setCompletedChapters] = useState([]);
  const [openMobileSidebar, setOpenMobileSidebar] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const fetchCourse = React.useCallback(async () => {
    try {
      const [courseRes, progressRes] = await Promise.all([
        fetch(`/api/course/${courseId}/full`),
        fetch(`/api/progress?courseId=${encodeURIComponent(courseId)}`),
      ]);
      if (!courseRes.ok) throw new Error("Failed to fetch course");
      const data = await courseRes.json();
      setCourse(data);

      if (progressRes.ok) {
        const prog = await progressRes.json();
        setCompletedChapters(prog.completedChapters || []);
      }
    } catch (error) {
      toast({ title: "Failed to load course", description: error.message, variant: "error" });
    }
  }, [courseId, toast]);

  useEffect(() => {
    fetchCourse();
  }, [fetchCourse]);

  const chapters = course?.chapters || course?.Chapters || [];
  const selectedChapter = chapters[selectedIndex];

  // Keyboard navigation: Alt+Left / Alt+Right
  useEffect(() => {
    const onKeyDown = (e) => {
      if (!e.altKey) return;
      if (e.key === "ArrowLeft" && selectedIndex > 0) {
        setSelectedIndex((i) => i - 1);
      } else if (e.key === "ArrowRight" && selectedIndex < chapters.length - 1) {
        setSelectedIndex((i) => i + 1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedIndex, chapters.length]);

  const toggleComplete = async () => {
    const currentlyDone = completedChapters.includes(selectedIndex);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          chapterIndex: selectedIndex,
          completed: !currentlyDone,
          timeSpentSeconds: 300,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update progress");
      setCompletedChapters(data.completedChapters || []);
      toast({
        title: !currentlyDone ? "Lesson marked complete!" : "Lesson marked incomplete",
        variant: "success",
      });
    } catch (err) {
      toast({ title: "Progress update failed", description: err.message, variant: "error" });
    }
  };

  const regenerateCurrentChapter = async () => {
    setRegenerating(true);
    try {
      const res = await fetch(`/api/chapters/${courseId}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterIndex: selectedIndex }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Regeneration failed");
      await fetchCourse();
      toast({ title: "Lesson regenerated", variant: "success" });
    } catch (err) {
      toast({ title: "Regeneration failed", description: err.message, variant: "error" });
    } finally {
      setRegenerating(false);
    }
  };

  const progressPercent =
    chapters.length > 0
      ? Math.round((completedChapters.length / chapters.length) * 100)
      : 0;

  const showSidebar = !focusMode && !sidebarCollapsed;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      {showSidebar && (
        <aside className="hidden md:flex w-72 shrink-0 flex-col h-screen sticky top-0 border-r border-border bg-sidebar">
          <div className="p-4 border-b border-sidebar-border space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-sm line-clamp-2">
                {course?.courseTitle || course?.courseMeta?.name || "Course Syllabus"}
              </h2>
            </div>
            <div>
              <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                <span>{completedChapters.length}/{chapters.length} completed</span>
                <span className="font-semibold text-foreground">{progressPercent}%</span>
              </div>
              <Progress value={progressPercent} className="h-1.5" />
            </div>
          </div>

          <div className="overflow-y-auto flex-1 divide-y divide-border/50">
            {chapters.map((chapter, index) => {
              const isSelected = selectedIndex === index;
              const isDone = completedChapters.includes(index);
              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => setSelectedIndex(index)}
                  className={`w-full text-left transition-colors border-l-4 relative ${
                    isSelected
                      ? "bg-indigo-500/10 border-l-indigo-500"
                      : "border-l-transparent hover:bg-accent/50"
                  }`}
                >
                  <div className="pr-8">
                    <ChapterListCard chapter={chapter} index={index} />
                  </div>
                  {isDone && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute right-3 top-1/2 -translate-y-1/2" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="p-3 border-t border-sidebar-border">
            <Link
              href="/dashboard"
              className="block text-center text-xs font-semibold bg-card border border-border hover:bg-accent py-2.5 rounded-xl"
            >
              ← Back to Dashboard
            </Link>
          </div>
        </aside>
      )}

      {/* Mobile Sidebar */}
      {openMobileSidebar && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden flex">
          <div className="h-full w-72 bg-sidebar border-r border-border flex flex-col">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <span className="font-bold text-sm truncate">
                {course?.courseTitle || "Syllabus"}
              </span>
              <button
                type="button"
                aria-label="Close syllabus"
                onClick={() => setOpenMobileSidebar(false)}
                className="p-1.5 rounded-lg hover:bg-accent"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 divide-y divide-border/50">
              {chapters.map((chapter, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    setSelectedIndex(index);
                    setOpenMobileSidebar(false);
                  }}
                  className={`w-full text-left border-l-4 ${
                    selectedIndex === index
                      ? "bg-indigo-500/10 border-l-indigo-500"
                      : "border-l-transparent"
                  }`}
                >
                  <ChapterListCard chapter={chapter} index={index} />
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1" onClick={() => setOpenMobileSidebar(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-14 px-4 sm:px-6 border-b border-border bg-background/85 backdrop-blur-xl sticky top-0 z-20 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Open chapters menu"
              onClick={() => setOpenMobileSidebar(true)}
              className="md:hidden p-2 rounded-lg border border-border bg-card"
            >
              <Menu className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label={sidebarCollapsed ? "Show syllabus sidebar" : "Collapse syllabus sidebar"}
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border bg-card text-xs font-medium hover:bg-accent"
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <PanelLeftClose className="w-4 h-4" />
              )}
              <span>{sidebarCollapsed ? "Show Syllabus" : "Hide Syllabus"}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFocusMode((f) => !f)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-border bg-card text-xs font-medium hover:bg-accent"
            >
              {focusMode ? (
                <>
                  <Minimize2 className="w-3.5 h-3.5" /> Exit Focus
                </>
              ) : (
                <>
                  <Maximize2 className="w-3.5 h-3.5" /> Focus Mode
                </>
              )}
            </button>
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-secondary text-secondary-foreground"
            >
              Dashboard
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">
          <ChapterContent
            chapter={selectedChapter}
            courseId={courseId}
            chapterIndex={selectedIndex}
            totalChapters={chapters.length}
            isCompleted={completedChapters.includes(selectedIndex)}
            isOwner={Boolean(course?.courseMeta?.isOwner)}
            regenerating={regenerating}
            onToggleComplete={toggleComplete}
            onPrev={() => setSelectedIndex((i) => Math.max(0, i - 1))}
            onNext={() => setSelectedIndex((i) => Math.min(chapters.length - 1, i + 1))}
            onRegenerateChapter={regenerateCurrentChapter}
          />
        </main>
      </div>
    </div>
  );
}
