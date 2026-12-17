import React from "react";
import YouTube from "react-youtube";
import ReactMarkdown from "react-markdown";
import { Download } from "lucide-react";
import QuizCard from "./QuizCard";
import { downloadNotesAsPdf } from "../../../../../lib/pdfNotes";

function ChapterContent({ chapter }) {
  const opts = {
    height: "100%",
    width: "100%",
    playerVars: { autoplay: 0 },
  };

  if (!chapter) {
    return <div className="p-6 md:p-10 text-gray-500">Select a chapter to start learning.</div>;
  }

  const chapterTitle =
    chapter?.chapterName || chapter?.ChapterName || chapter?.chapterTitle || "Chapter";

  const handleDownloadPdf = () => {
    const sections = [];
    (chapter?.fields || []).forEach((f, idx) => {
      sections.push({
        title: f?.fieldName || f?.name || `Section ${idx + 1}`,
        description: f?.description || "",
        codeExample: f?.codeExample || "",
      });
    });
    (chapter?.details || []).forEach((d, idx) => {
      sections.push({
        title: d?.fieldName || `Section ${idx + 1}`,
        description: d?.description || "",
        codeExample: d?.codeExample || "",
      });
    });
    (chapter?.chapters || []).forEach((s, idx) => {
      sections.push({
        title: s?.chapterTitle || s?.chapterName || `Section ${idx + 1}`,
        description: s?.description || "",
        codeExample: s?.codeExample || "",
      });
    });

    downloadNotesAsPdf({
      title: chapterTitle,
      subtitle: [
        chapter?.about,
        chapter?.duration ? `Duration: ${chapter.duration}` : "",
      ]
        .filter(Boolean)
        .join("  |  "),
      sections,
      rawText: sections.length === 0 ? [chapter?.about, chapter?.summary].filter(Boolean).join("\n\n") : "",
      filename: `${chapterTitle}-notes.pdf`,
    });
  };

  return (
    <div className="p-4 sm:p-6 md:p-10 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-4">
        <div>
          <h2 className="font-bold text-xl sm:text-2xl">{chapterTitle}</h2>
          {chapter?.about && <p className="text-gray-500 mt-1 text-sm sm:text-base">{chapter.about}</p>}
          {chapter?.duration && (
            <p className="text-sm text-blue-600 mt-1">Duration: {chapter.duration}</p>
          )}
        </div>
        <button
          onClick={handleDownloadPdf}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-semibold shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-95 transition-all shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download Notes PDF
        </button>
      </div>

      {/* Main video - only show if videoId exists */}
      {chapter?.videoId ? (
        <div className="flex justify-center my-6">
          <div className="w-full max-w-3xl aspect-video border border-gray-300 rounded-xl overflow-hidden shadow-sm">
            <YouTube
              videoId={chapter.videoId}
              opts={opts}
              className="w-full h-full"
              iframeClassName="w-full h-full"
              onError={(error) => {
                console.error("YouTube Error (Main):", error);
              }}
            />
          </div>
        </div>
      ) : (
        <div className="text-yellow-600 text-center my-6 p-4 bg-yellow-50 rounded-xl">
          <p>No video available for this chapter.</p>
        </div>
      )}

      {/* Handle different data structures - fields, details, or chapters */}
      <div>
        <h3 className="font-semibold text-xl mb-4">Chapter Content:</h3>

        {/* Handle 'fields' array */}
        {chapter?.fields?.map((field, index) => {
          console.log(`DEBUG: Field ${index}:`, field);

          return (
            <div key={index} className="p-5 bg-sky-50 mb-3 rounded-lg shadow-sm">
              <h2 className="font-medium text-lg">
                {field?.fieldName || field?.name || `Section ${index + 1}`}
              </h2>

              {field?.description && (
                <div className="mt-2">
                  <ReactMarkdown>{field.description}</ReactMarkdown>
                </div>
              )}

              {/* Video for field section - only show if exists */}
              {field?.videoId ? (
                <div className="flex justify-center my-6">
                  <div className="w-full max-w-2xl aspect-video border border-gray-300 rounded-xl overflow-hidden">
                    <YouTube
                      videoId={field.videoId}
                      opts={opts}
                      className="w-full h-full"
                      iframeClassName="w-full h-full"
                      onError={(error) => {
                        console.error(`YouTube Error (Field ${index}):`, error);
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-500 mt-2">
                  📝 Text content only
                </div>
              )}

              {field?.codeExample && (
                <div className="p-4 bg-black text-white rounded-md mt-3 overflow-x-auto text-xs sm:text-sm">
                  <pre><code>{field.codeExample}</code></pre>
                </div>
              )}
            </div>
          );
        })}

        {/* Handle 'details' array (fallback) */}
        {chapter?.details?.map((detail, index) => {
          console.log(`DEBUG: Detail ${index}:`, detail);

          return (
            <div key={`detail-${index}`} className="p-5 bg-green-50 mb-3 rounded-lg shadow-sm">
              <h2 className="font-medium text-lg">
                {detail?.fieldName || `Section ${index + 1}`}
              </h2>

              {detail?.description && (
                <div className="mt-2">
                  <ReactMarkdown>{detail.description}</ReactMarkdown>
                </div>
              )}

              {detail?.videoId ? (
                <div className="flex justify-center my-6">
                  <div className="w-full max-w-2xl aspect-video border border-gray-300 rounded-xl overflow-hidden">
                    <YouTube videoId={detail.videoId} opts={opts} className="w-full h-full" iframeClassName="w-full h-full" />
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-500 mt-2">
                  📝 Text content only
                </div>
              )}

              {detail?.codeExample && (
                <div className="p-4 bg-black text-white rounded-md mt-3 overflow-x-auto text-xs sm:text-sm">
                  <pre><code>{detail.codeExample}</code></pre>
                </div>
              )}
            </div>
          );
        })}

        {/* Handle 'chapters' array (fallback) */}
        {chapter?.chapters?.map((subChapter, index) => {
          console.log(`DEBUG: Subchapter ${index}:`, subChapter);

          return (
            <div key={`sub-${index}`} className="p-5 bg-purple-50 mb-3 rounded-lg shadow-sm">
              <h2 className="font-medium text-lg">
                {subChapter?.chapterTitle || subChapter?.chapterName || `Section ${index + 1}`}
              </h2>

              {subChapter?.description && (
                <div className="mt-2">
                  <ReactMarkdown>{subChapter.description}</ReactMarkdown>
                </div>
              )}

              {subChapter?.videoId && (
                <div className="flex justify-center my-6">
                  <div className="w-full max-w-2xl aspect-video border border-gray-300 rounded-xl overflow-hidden">
                    <YouTube videoId={subChapter.videoId} opts={opts} className="w-full h-full" iframeClassName="w-full h-full" />
                  </div>
                </div>
              )}

              {subChapter?.codeExample && (
                <div className="p-4 bg-black text-white rounded-md mt-3 overflow-x-auto text-xs sm:text-sm">
                  <pre><code>{subChapter.codeExample}</code></pre>
                </div>
              )}
            </div>
          );
        })}

        {/* Show message if no content arrays found */}
        {!chapter?.fields && !chapter?.details && !chapter?.chapters && (
          <div className="text-center text-gray-500 p-8">
            No detailed content available for this chapter.
          </div>
        )}
      </div>

      {/* Quiz Section */}
      <QuizCard chapter={chapter} />
    </div>
  );
}

export default ChapterContent;