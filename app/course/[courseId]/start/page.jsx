"use client";
import React, { useEffect, useState, use } from "react";
import ChapterListCard from "./_components/ChapterListCard";
import ChapterContent from "./_components/ChapterContent";
import Link from "next/link";
import { HiMenuAlt2 } from "react-icons/hi";

function CourseStart({ params }) {
  const { courseId } = use(params);

  const [course, setCourse] = useState();
  const [selectedChapter, setSelectedChapter] = useState();
  const [openSidebar, setOpenSidebar] = useState(false);

  const GetCourse = React.useCallback(async () => {
    try {
      console.log("🔍 DEBUG: Fetching full course info via API for ID:", courseId);

      const response = await fetch(`/api/course/${courseId}/full`);
      if (!response.ok) throw new Error("Failed to fetch course data");

      const parsedOutput = await response.json();
      const enrichedChapters = parsedOutput.chapters || parsedOutput.Chapters || [];

      setCourse(parsedOutput);

      if (enrichedChapters.length > 0) {
        console.log("🔍 DEBUG: Selecting first enriched chapter");
        setSelectedChapter(enrichedChapters[0]);
      }
    } catch (error) {
      console.error("❌ Error in GetCourse:", error);
    }
  }, [courseId]);

  useEffect(() => {
    GetCourse();
  }, [GetCourse]);

  return (
    <div className="flex min-h-screen bg-[#060612] text-gray-200">
      {/* Ambient background glow orbs */}
      <div className="fixed top-[-200px] left-[-100px] w-[500px] h-[500px] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-[-200px] right-[-100px] w-[400px] h-[400px] rounded-full bg-pink-900/15 blur-[100px] pointer-events-none z-0" />

      {/* Desktop Sidebar */}
      <div className="fixed md:w-72 hidden md:flex flex-col h-screen border-r border-white/10 bg-[#070715]/60 backdrop-blur-xl z-20 overflow-hidden">
        <div className="p-5 border-b border-white/10 bg-gradient-to-r from-purple-900/20 to-pink-900/20 relative">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-pink-500/5 pointer-events-none"></div>
          <h2 className="font-extrabold text-lg gradient-text line-clamp-1 relative z-10 leading-tight">
            {course?.courseTitle || course?.chapterTitle || "Course Chapters"}
          </h2>
          <p className="text-xs text-gray-400 mt-1 font-medium relative z-10">Chapters Syllabus</p>
        </div>

        <div className="overflow-y-auto flex-1 divide-y divide-white/5">
          {(course?.chapters || course?.Chapters || []).map((chapter, index) => {
            const isSelected = (selectedChapter?.chapterTitle || selectedChapter?.chapterName || selectedChapter?.ChapterName) ===
              (chapter?.chapterTitle || chapter?.chapterName || chapter?.ChapterName);
            return (
              <div
                key={index}
                className={`cursor-pointer transition-all duration-300 relative border-l-4 ${isSelected
                  ? "bg-purple-500/10 border-l-purple-500 shadow-[inset_4px_0_15px_rgba(168,85,247,0.15)]"
                  : "border-l-transparent"
                }`}
                onClick={() => {
                  setSelectedChapter(chapter);
                }}
              >
                <ChapterListCard chapter={chapter} index={index} />
              </div>
            );
          })}
        </div>
        
        <div className="p-4 border-t border-white/10 bg-[#070715]/80">
          <Link href="/dashboard" className="block text-center text-sm font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 py-3 rounded-2xl transition-all duration-300 active:scale-95">
            ← Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Mobile Sidebar Slide-over Panel */}
      {openSidebar && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm md:hidden flex">
          <div className="h-full w-72 bg-[#070715] border-r border-white/10 flex flex-col z-50 animate-in slide-in-from-left duration-300">
            <div className="p-5 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-purple-900/20 to-pink-900/20">
              <div className="max-w-[80%] flex flex-col">
                <h2 className="font-bold text-base gradient-text line-clamp-1">
                  {course?.courseTitle || course?.chapterTitle || "Course Chapters"}
                </h2>
                <span className="text-[10px] text-gray-400 font-medium">Chapters Syllabus</span>
              </div>
              <button 
                onClick={() => setOpenSidebar(false)} 
                className="text-gray-400 hover:text-white bg-white/5 border border-white/10 w-8 h-8 rounded-full flex items-center justify-center transition-colors active:scale-90"
              >
                ✕
              </button>
            </div>
            
            <div className="overflow-y-auto flex-1 divide-y divide-white/5">
              {(course?.chapters || course?.Chapters || []).map((chapter, index) => {
                const isSelected = (selectedChapter?.chapterTitle || selectedChapter?.chapterName || selectedChapter?.ChapterName) ===
                  (chapter?.chapterTitle || chapter?.chapterName || chapter?.ChapterName);
                return (
                  <div
                    key={index}
                    className={`cursor-pointer transition-all duration-300 border-l-4 ${isSelected
                      ? "bg-purple-500/10 border-l-purple-500"
                      : "border-l-transparent"
                    }`}
                    onClick={() => {
                      setSelectedChapter(chapter);
                      setOpenSidebar(false);
                    }}
                  >
                    <ChapterListCard chapter={chapter} index={index} />
                  </div>
                );
              })}
            </div>

            <div className="p-4 border-t border-white/10 bg-[#070715]">
              <Link href="/dashboard" className="block text-center text-xs font-bold bg-white/5 border border-white/10 text-gray-300 py-3.5 rounded-2xl">
                ← Back to Dashboard
              </Link>
            </div>
          </div>
          <div className="flex-1 h-full" onClick={() => setOpenSidebar(false)}></div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="md:ml-72 flex-1 flex flex-col min-h-screen relative z-10 overflow-hidden">
        {/* Mobile sticky top navigation */}
        <div className="md:hidden flex items-center justify-between p-4 border-b border-white/10 bg-[#060612]/80 backdrop-blur-md sticky top-0 z-20">
          <button
            onClick={() => setOpenSidebar(true)}
            className="flex items-center gap-2 text-sm font-bold bg-white/5 hover:bg-white/10 text-gray-200 px-4 py-2.5 rounded-2xl border border-white/10 transition-all active:scale-95 shadow-md"
          >
            <HiMenuAlt2 className="w-5 h-5 text-purple-400" />
            <span>Chapters</span>
          </button>
          
          <Link href="/dashboard" className="text-xs font-bold text-pink-400 bg-pink-500/10 px-4 py-2.5 rounded-2xl border border-pink-500/20 transition-all active:scale-95 shadow-md">
            Dashboard
          </Link>
        </div>

        {/* Content container */}
        <div className="flex-1 p-4 sm:p-6 md:p-8 lg:p-10 max-w-5xl mx-auto w-full">
          <ChapterContent chapter={selectedChapter} />
        </div>
      </div>
    </div>
  );
}

export default CourseStart;