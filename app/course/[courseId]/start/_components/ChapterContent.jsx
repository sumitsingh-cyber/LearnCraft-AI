import React from "react";
import YouTube from "react-youtube";
import ReactMarkdown from "react-markdown";
import QuizCard from "./QuizCard";

function ChapterContent({ chapter }) {
  const opts = {
    height: "100%",
    width: "100%",
    playerVars: { autoplay: 0 },
  };

  if (!chapter) {
    return (
      <div className="flex flex-col items-center justify-center p-10 text-center min-h-[50vh]">
        <div className="w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center text-2xl mb-4 border border-purple-500/20">📖</div>
        <p className="text-gray-400 font-medium">Select a chapter from the syllabus to start learning.</p>
      </div>
    );
  }

  return (
    <div className="py-6 px-4 md:px-8 max-w-4xl mx-auto w-full">
      {/* Title & Metadata */}
      <div className="mb-8 border-b border-white/10 pb-6 relative">
        <div className="absolute -top-10 left-10 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -z-10"></div>
        <h2 className="font-extrabold text-3xl md:text-4xl gradient-text mb-3 leading-tight">
          {chapter?.chapterName || chapter?.ChapterName || chapter?.chapterTitle || "Chapter"}
        </h2>
        <p className="text-gray-400 text-sm md:text-base leading-relaxed mb-4">{chapter?.about}</p>
        <div className="flex items-center gap-2 text-xs font-bold text-pink-400 bg-pink-500/10 px-3 py-1.5 rounded-full border border-pink-500/25 w-fit">
          ⏱️ Duration: {chapter?.duration || "10 mins"}
        </div>
      </div>

      {/* Main video */}
      {chapter?.videoId ? (
        <div className="flex justify-center my-8 w-full">
          <div className="relative w-full aspect-video max-w-3xl rounded-3xl overflow-hidden shadow-[0_15px_50px_rgba(0,0,0,0.5)] border border-white/15">
            <YouTube
              videoId={chapter.videoId}
              opts={opts}
              className="absolute inset-0 w-full h-full"
              onError={(error) => {
                console.error("YouTube Error (Main):", error);
              }}
            />
          </div>
        </div>
      ) : (
        <div className="text-amber-300/80 text-center my-8 p-6 bg-amber-500/5 border border-amber-500/20 rounded-2xl flex items-center justify-center gap-2">
          <span>📝 Text content only (No video available)</span>
        </div>
      )}

      {/* Chapter Sections */}
      <div className="mt-10">
        <h3 className="font-extrabold text-xl md:text-2xl text-white mb-6 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></span>
          Detailed Study Material
        </h3>

        {/* Handle 'fields' array */}
        {chapter?.fields?.map((field, index) => (
          <div key={index} className="p-6 md:p-8 glass rounded-3xl mb-6 border border-white/10 shadow-lg relative overflow-hidden card-hover">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
            <h4 className="font-black text-lg md:text-xl text-white mb-4">
              {field?.fieldName || field?.name || `Section ${index + 1}`}
            </h4>

            {field?.description && (
              <div className="mt-2 text-gray-300 leading-relaxed text-sm md:text-base prose prose-invert max-w-none">
                <ReactMarkdown>{field.description}</ReactMarkdown>
              </div>
            )}

            {/* Video for field section */}
            {field?.videoId && (
              <div className="flex justify-center my-8 w-full">
                <div className="relative w-full aspect-video max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-white/15">
                  <YouTube
                    videoId={field.videoId}
                    opts={opts}
                    className="absolute inset-0 w-full h-full"
                  />
                </div>
              </div>
            )}

            {field?.codeExample && (
              <div className="p-5 bg-black/60 border border-white/10 rounded-2xl mt-5 overflow-x-auto shadow-inner relative group">
                <div className="absolute top-3 right-3 text-[10px] text-gray-500 font-bold uppercase tracking-wider select-none">Code Snippet</div>
                <pre className="text-emerald-400 font-mono text-xs md:text-sm leading-relaxed"><code className="block select-text">{field.codeExample}</code></pre>
              </div>
            )}
          </div>
        ))}

        {/* Handle 'details' array (fallback) */}
        {chapter?.details?.map((detail, index) => (
          <div key={`detail-${index}`} className="p-6 md:p-8 glass rounded-3xl mb-6 border border-white/10 shadow-lg relative overflow-hidden card-hover">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
            <h4 className="font-black text-lg md:text-xl text-white mb-4">
              {detail?.fieldName || `Section ${index + 1}`}
            </h4>

            {detail?.description && (
              <div className="mt-2 text-gray-300 leading-relaxed text-sm md:text-base prose prose-invert max-w-none">
                <ReactMarkdown>{detail.description}</ReactMarkdown>
              </div>
            )}

            {detail?.videoId && (
              <div className="flex justify-center my-8 w-full">
                <div className="relative w-full aspect-video max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-white/15">
                  <YouTube
                    videoId={detail.videoId}
                    opts={opts}
                    className="absolute inset-0 w-full h-full"
                  />
                </div>
              </div>
            )}

            {detail?.codeExample && (
              <div className="p-5 bg-black/60 border border-white/10 rounded-2xl mt-5 overflow-x-auto shadow-inner relative group">
                <div className="absolute top-3 right-3 text-[10px] text-gray-500 font-bold uppercase tracking-wider select-none">Code Snippet</div>
                <pre className="text-emerald-400 font-mono text-xs md:text-sm leading-relaxed"><code className="block select-text">{detail.codeExample}</code></pre>
              </div>
            )}
          </div>
        ))}

        {/* Handle 'chapters' array (fallback) */}
        {chapter?.chapters?.map((subChapter, index) => (
          <div key={`sub-${index}`} className="p-6 md:p-8 glass rounded-3xl mb-6 border border-white/10 shadow-lg relative overflow-hidden card-hover">
            <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
            <h4 className="font-black text-lg md:text-xl text-white mb-4">
              {subChapter?.chapterTitle || subChapter?.chapterName || `Section ${index + 1}`}
            </h4>

            {subChapter?.description && (
              <div className="mt-2 text-gray-300 leading-relaxed text-sm md:text-base prose prose-invert max-w-none">
                <ReactMarkdown>{subChapter.description}</ReactMarkdown>
              </div>
            )}

            {subChapter?.videoId && (
              <div className="flex justify-center my-8 w-full">
                <div className="relative w-full aspect-video max-w-2xl rounded-3xl overflow-hidden shadow-2xl border border-white/15">
                  <YouTube
                    videoId={subChapter.videoId}
                    opts={opts}
                    className="absolute inset-0 w-full h-full"
                  />
                </div>
              </div>
            )}

            {subChapter?.codeExample && (
              <div className="p-5 bg-black/60 border border-white/10 rounded-2xl mt-5 overflow-x-auto shadow-inner relative group">
                <div className="absolute top-3 right-3 text-[10px] text-gray-500 font-bold uppercase tracking-wider select-none">Code Snippet</div>
                <pre className="text-emerald-400 font-mono text-xs md:text-sm leading-relaxed"><code className="block select-text">{subChapter.codeExample}</code></pre>
              </div>
            )}
          </div>
        ))}

        {/* Show message if no content arrays found */}
        {!chapter?.fields && !chapter?.details && !chapter?.chapters && (
          <div className="text-center text-gray-500 py-12 glass rounded-3xl border border-white/10">
            No detailed content sections available for this chapter.
          </div>
        )}
      </div>

      {/* Quiz Section */}
      <div className="mt-12">
        <QuizCard chapter={chapter} />
      </div>
    </div>
  );
}

export default ChapterContent;