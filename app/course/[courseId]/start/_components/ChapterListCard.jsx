import React from "react";
import { AiOutlineClockCircle } from "react-icons/ai";

function ChapterListCard({ chapter, index }) {
  return (
    <div className="grid grid-cols-5 p-4 items-center gap-3 hover:bg-white/5 transition-colors">
      <div className="flex justify-center">
        <h2 className="w-8 h-8 flex items-center justify-center font-bold text-white bg-gradient-to-r from-purple-600 to-pink-600 rounded-full shadow-md shadow-purple-500/20">
          {index + 1}
        </h2>
      </div>
      <div className="col-span-4">
        {/* ✅ FIXED: Handle both chapterName and chapterTitle */}
        <h2 className="font-bold text-sm text-gray-200 group-hover:text-white line-clamp-2 leading-snug">
          {chapter?.chapterName || chapter?.ChapterName || chapter?.chapterTitle || `Chapter ${index + 1}`}
        </h2>
        <h2 className="flex items-center gap-1.5 text-xs text-pink-400 font-semibold mt-1">
          <AiOutlineClockCircle className="w-3.5 h-3.5" />
          {chapter?.duration || "5 min"}
        </h2>
      </div>
    </div>
  );
}

export default ChapterListCard;