"use client";
import React, { useEffect, useState, use } from "react";
import Link from "next/link";
import { Menu, X, ArrowLeft } from "lucide-react";
import ChapterListCard from "./_components/ChapterListCard";
import ChapterContent from "./_components/ChapterContent";

function CourseStart({ params }) {
  const { courseId } = use(params);

  const [course, setCourse] = useState();
  const [selectedChapter, setSelectedChapter] = useState();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const GetCourse = React.useCallback(async () => {
    try {
      const response = await fetch(`/api/course/${courseId}/full`);
      if (!response.ok) throw new Error("Failed to fetch course data");

      const parsedOutput = await response.json();
      const enrichedChapters = parsedOutput.chapters || parsedOutput.Chapters || [];

      setCourse(parsedOutput);

      if (enrichedChapters.length > 0) {
        setSelectedChapter(enrichedChapters[0]);
      }
    } catch (error) {
      console.error("❌ Error in GetCourse:", error);
    }
  }, [courseId]);

  useEffect(() => {
    GetCourse();
  }, [GetCourse]);

  const chapters = course?.chapters || course?.Chapters || [];

  const renderChapterList = (onSelectClose) => (
    <div className="overflow-y-auto flex-1">
      {chapters.map((chapter, index) => {
        const isSelected =
          (selectedChapter?.chapterTitle || selectedChapter?.chapterName || selectedChapter?.ChapterName) ===
          (chapter?.chapterTitle || chapter?.chapterName || chapter?.ChapterName);

        return (
          <div
            key={index}
            className={`cursor-pointer hover:bg-blue-50 transition-colors ${
              isSelected ? "bg-purple-100" : ""
            }`}
            onClick={() => {
              setSelectedChapter(chapter);
              if (onSelectClose) onSelectClose();
            }}
          >
            <ChapterListCard chapter={chapter} index={index} />
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      {/* Mobile Top Bar */}
      <div className="md:hidden sticky top-0 z-40 flex items-center justify-between gap-3 px-4 py-3 bg-blue-600 text-white shadow-md">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open chapters"
            className="p-2 rounded-lg bg-white/15 hover:bg-white/25 transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
          <h2 className="font-semibold text-base truncate">
            {course?.chapterTitle || course?.courseTitle || "Course"}
          </h2>
        </div>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1 text-xs font-medium bg-white/15 hover:bg-white/25 px-3 py-1.5 rounded-lg shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
        </Link>
      </div>

      {/* Mobile Chapter Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-2xl z-10">
            <div className="flex items-center justify-between bg-blue-600 p-4 text-white">
              <h2 className="font-semibold text-base truncate">
                {course?.chapterTitle || course?.courseTitle || "Chapters"}
              </h2>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-1 rounded-lg hover:bg-white/20"
                aria-label="Close chapters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderChapterList(() => setMobileMenuOpen(false))}
          </div>
        </div>
      )}

      {/* Desktop Sidebar */}
      <div className="fixed md:w-72 hidden md:flex flex-col h-screen border-r shadow-sm bg-white">
        <div className="bg-blue-600 p-4 text-white">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-xs text-blue-100 hover:text-white mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Dashboard
          </Link>
          <h2 className="font-semibold text-lg leading-snug">
            {course?.chapterTitle || course?.courseTitle}
          </h2>
        </div>

        {renderChapterList()}
      </div>

      <div className="md:ml-72 flex-1 min-w-0">
        <ChapterContent chapter={selectedChapter} />
      </div>
    </div>
  );
}

export default CourseStart;