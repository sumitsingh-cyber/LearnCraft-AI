"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { Check, Copy, Play } from "lucide-react";
import CourseBasicInfo from "../_components/CourseBasicInfo";
import YouTube from "react-youtube";
import ReactMarkdown from "react-markdown";
import { Button } from "../../../../components/button";
import { useToast } from "../../../../components/Toast";

export default function FinishPage() {
  const { courseId } = useParams();
  const { isLoaded, user } = useUser();
  const { toast } = useToast();

  const [course, setCourse] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  const fetchCourseData = React.useCallback(async () => {
    if (!courseId) return;
    try {
      setLoading(true);
      const [courseRes, chaptersRes] = await Promise.all([
        fetch(`/api/course/${courseId}`),
        fetch(`/api/chapters/${courseId}`),
      ]);

      if (!courseRes.ok) {
        const err = await courseRes.json().catch(() => ({}));
        throw new Error(err.error || `Course fetch failed: ${courseRes.status}`);
      }
      if (!chaptersRes.ok) {
        const err = await chaptersRes.json().catch(() => ({}));
        throw new Error(err.error || `Chapters fetch failed: ${chaptersRes.status}`);
      }

      setCourse(await courseRes.json());
      setChapters(await chaptersRes.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (isLoaded && user && courseId) fetchCourseData();
  }, [isLoaded, user, courseId, fetchCourseData]);

  if (!isLoaded || loading) {
    return <div className="p-10 text-center text-muted-foreground">Loading your published course...</div>;
  }
  if (!user) return <div className="p-10 text-center">Please sign in to view this course.</div>;
  if (error) return <div className="p-10 text-center text-rose-500">Error: {error}</div>;
  if (!course) return <div className="p-10 text-center">No course found.</div>;

  const shareUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/course/${courseId}/start`
      : `/course/${courseId}/start`;

  const copyShareUrl = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    toast({ title: "Course link copied", variant: "success" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="px-4 sm:px-8 max-w-5xl mx-auto py-8 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold gradient-text">Your Course is Ready!</h1>
        <p className="text-sm text-muted-foreground">
          Share the course link or launch the interactive learning workspace.
        </p>
      </div>

      <CourseBasicInfo course={course} refreshData={fetchCourseData} />

      <div className="glass rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="text-xs sm:text-sm text-muted-foreground truncate max-w-full">
          <span className="font-semibold text-foreground mr-2">Course URL:</span>
          {shareUrl}
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" size="sm" onClick={copyShareUrl}>
            {copied ? <Check className="w-4 h-4 mr-1.5" /> : <Copy className="w-4 h-4 mr-1.5" />}
            {copied ? "Copied" : "Copy Link"}
          </Button>
          <Link href={`/course/${courseId}/start`}>
            <Button size="sm" className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white">
              <Play className="w-4 h-4 mr-1.5" />
              Open Workspace
            </Button>
          </Link>
        </div>
      </div>

      <div className="space-y-6">
        {chapters.map((chapter, idx) => {
          const content =
            typeof chapter.content === "string"
              ? JSON.parse(chapter.content || "{}")
              : chapter.content || {};
          const videoId = chapter.videoId || content.videoId;
          const sections = content.fields || content.details || content.chapters || [];

          return (
            <div key={idx} className="glass p-6 rounded-2xl space-y-4">
              <h2 className="font-bold text-xl">
                {idx + 1}. {content.chapterTitle || content.chapterName || `Chapter ${idx + 1}`}
              </h2>
              {content.about && <p className="text-sm text-muted-foreground">{content.about}</p>}

              {videoId && (
                <div className="relative w-full aspect-video max-w-2xl rounded-2xl overflow-hidden border border-border">
                  <YouTube
                    videoId={videoId}
                    opts={{ height: "100%", width: "100%", playerVars: { autoplay: 0 } }}
                    className="absolute inset-0 w-full h-full"
                  />
                </div>
              )}

              {Array.isArray(sections) &&
                sections.map((item, i) => (
                  <div key={i} className="p-4 rounded-xl bg-muted/40 border border-border space-y-2">
                    <h3 className="font-semibold text-base">
                      {item.fieldName || item.chapterTitle || `Section ${i + 1}`}
                    </h3>
                    {item.description && (
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown>{item.description}</ReactMarkdown>
                      </div>
                    )}
                    {item.videoId && (
                      <div className="relative w-full aspect-video max-w-xl rounded-xl overflow-hidden border border-border mt-2">
                        <YouTube
                          videoId={item.videoId}
                          opts={{ height: "100%", width: "100%", playerVars: { autoplay: 0 } }}
                          className="absolute inset-0 w-full h-full"
                        />
                      </div>
                    )}
                  </div>
                ))}
            </div>
          );
        })}
      </div>
    </div>
  );
}
