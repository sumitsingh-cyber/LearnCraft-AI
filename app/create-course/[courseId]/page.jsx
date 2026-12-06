"use client";

import React, { useEffect, useState, use } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { Button } from "../../../components/button";
import LoadingDialog from "../_components/LoadingDialog";
import CourseBasicInfo from "./_components/CourseBasicInfo";
import CourseDetail from "./_components/CourseDetail";
import ChapterList from "./_components/ChapterList";
import { useToast } from "../../../components/Toast";

export default function CourseLayout({ params }) {
  const { courseId } = use(params);
  const { isLoaded, user } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchCourse = React.useCallback(async () => {
    if (!courseId) return;
    try {
      const res = await fetch(`/api/course/${courseId}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `API returned status ${res.status}`);
      }
      const data = await res.json();
      setCourse(data);
    } catch (err) {
      setError(err.message);
    }
  }, [courseId]);

  useEffect(() => {
    if (isLoaded && user && courseId) fetchCourse();
  }, [isLoaded, user, courseId, fetchCourse]);

  if (!isLoaded) return <div className="p-10 text-center text-muted-foreground">Loading...</div>;
  if (!user) return <div className="p-10 text-center">Please sign in to view this course.</div>;
  if (error) return <div className="p-10 text-center text-rose-500">Error: {error}</div>;
  if (!course) return <div className="p-10 text-center text-muted-foreground">Loading course layout...</div>;

  const bannerUrl =
    course.courseBanner && !course.courseBanner.includes("via.placeholder.com")
      ? course.courseBanner
      : "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=1200&q=80";

  const generateChapters = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/chapters/${courseId}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Generation failed (${res.status})`);
      }

      toast({
        title: "Course content generated!",
        description: "All lessons, videos, and RAG search chunks are ready.",
        variant: "success",
      });
      router.push(`/create-course/${courseId}/finish`);
    } catch (err) {
      toast({
        title: "Chapter generation failed",
        description: err.message,
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-8 px-4 sm:px-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-extrabold text-2xl sm:text-3xl">Course Layout & Curriculum</h1>
      </div>

      <div className="relative w-full h-56 sm:h-64 rounded-2xl overflow-hidden border border-border">
        <Image
          src={bannerUrl}
          alt={course.name || "Course Banner"}
          fill
          className="object-cover"
          priority
        />
      </div>

      <LoadingDialog loading={loading} />

      <CourseBasicInfo course={course} refreshData={fetchCourse} />
      <CourseDetail course={course} />
      <ChapterList course={course} refreshData={fetchCourse} />

      <div className="flex justify-end pt-4 pb-10">
        <Button
          onClick={generateChapters}
          disabled={loading}
          size="lg"
          className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          {loading ? "Generating Full Lessons..." : "Generate Full Course Content"}
        </Button>
      </div>
    </div>
  );
}
