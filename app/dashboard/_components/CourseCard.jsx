"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BookOpen, MoreVertical, Play, Settings2, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../../components/dropdown-menu";
import { Progress } from "../../../components/progress";
import { useToast } from "../../../components/Toast";

function parseChapterCount(course) {
  if (typeof course?.totalChapters === "number" && course.totalChapters > 0) {
    return course.totalChapters;
  }
  if (Number(course?.noOfChapters) > 0) return Number(course.noOfChapters);
  try {
    const parsed =
      typeof course?.courseOutput === "string"
        ? JSON.parse(course.courseOutput)
        : course?.courseOutput;
    return parsed?.chapters?.length || parsed?.Chapters?.length || 0;
  } catch {
    return 0;
  }
}

export default function CourseCard({ course, refreshData, displayUser = false }) {
  const { toast } = useToast();
  const [deleting, setDeleting] = useState(false);

  const bannerUrl =
    course?.courseBanner && !course.courseBanner.includes("via.placeholder.com")
      ? course.courseBanner
      : "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&h=450&fit=crop";

  const numberOfChapters = parseChapterCount(course);
  const level = course?.level || "Beginner";
  const targetHref = course?.publish
    ? `/course/${course.courseId}/start`
    : `/create-course/${course.courseId}`;

  const handleOnDelete = async () => {
    if (!confirm(`Delete "${course?.name}"? This action cannot be undone.`)) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/course/${course.courseId}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to delete course");
      }
      toast({
        title: "Course deleted",
        description: `"${course?.name}" was removed.`,
        variant: "success",
      });
      if (typeof refreshData === "function") await refreshData();
    } catch (err) {
      toast({
        title: "Delete failed",
        description: err.message,
        variant: "error",
      });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="glass rounded-2xl p-3.5 flex flex-col justify-between card-hover h-full">
      <div>
        <Link href={targetHref} className="block relative h-44 w-full rounded-xl overflow-hidden bg-muted">
          <Image
            src={bannerUrl}
            fill
            sizes="(max-width: 768px) 100vw, 33vw"
            className="object-cover transition-transform duration-300 hover:scale-105"
            alt={course?.name || "Course banner"}
          />
          <div className="absolute top-2.5 left-2.5 flex gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-black/65 text-white backdrop-blur-md">
              {course?.category || "General"}
            </span>
          </div>
          {course?.publish !== undefined && (
            <span
              className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold backdrop-blur-md ${
                course.publish
                  ? "bg-emerald-600/85 text-white"
                  : "bg-amber-500/85 text-white"
              }`}
            >
              {course.publish ? "Published" : "Draft"}
            </span>
          )}
        </Link>

        <div className="pt-3.5 px-1">
          <div className="flex items-start justify-between gap-2">
            <Link
              href={targetHref}
              className="font-bold text-base leading-snug line-clamp-2 hover:text-indigo-500 transition-colors"
            >
              {course?.name || "Untitled Course"}
            </Link>

            {!displayUser && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    aria-label="Course options"
                    disabled={deleting}
                    className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent shrink-0"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href={`/create-course/${course.courseId}`} className="flex items-center gap-2">
                      <Settings2 className="w-4 h-4" /> Edit Layout
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={handleOnDelete}
                    className="text-rose-500 focus:text-rose-500 flex items-center gap-2"
                  >
                    <Trash2 className="w-4 h-4" /> Delete Course
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>

          <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              {numberOfChapters} Chapters
            </span>
            <span className="px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground font-medium">
              {level}
            </span>
          </div>

          {typeof course?.progressPercent === "number" && course.publish && (
            <div className="mt-3">
              <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
                <span>Progress</span>
                <span className="font-semibold text-foreground">{course.progressPercent}%</span>
              </div>
              <Progress value={course.progressPercent} className="h-1.5" />
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-border flex items-center justify-between gap-2 px-1">
        {displayUser ? (
          <div className="flex items-center gap-2 min-w-0">
            {course?.userProfileImage ? (
              <Image
                src={course.userProfileImage}
                width={22}
                height={22}
                alt={course?.userName || "Creator"}
                className="rounded-full shrink-0"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-indigo-500 text-white text-xs flex items-center justify-center font-bold shrink-0">
                {course?.userName?.charAt(0)?.toUpperCase() || "L"}
              </div>
            )}
            <span className="text-xs text-muted-foreground truncate">{course?.userName}</span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground">{course?.Duration || "Self-paced"}</span>
        )}

        <Link
          href={targetHref}
          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-500 hover:text-indigo-400 shrink-0"
        >
          <Play className="w-3.5 h-3.5" />
          {course?.publish ? "Learn" : "Setup"}
        </Link>
      </div>
    </div>
  );
}
