"use client";

import React, { useState } from "react";
import { Puzzle, Play } from "lucide-react";
import { Button } from "../../../../components/button";
import Image from "next/image";
import EditCourseBasicInfo from "./EditCourseBasicInfo";
import { Input } from "../../../../components/input";
import Link from "next/link";
import { useToast } from "../../../../components/Toast";

export default function CourseBasicInfo({ course, refreshData }) {
  const { toast } = useToast();
  let output = {};
  try {
    output = course?.courseOutput ? JSON.parse(course.courseOutput) : {};
  } catch {
    output = {};
  }

  const initialBanner =
    course?.courseBanner ||
    output?.imageUrl ||
    "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=1200&q=80";

  const [imageUrl, setImageUrl] = useState(initialBanner);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  const onFileSelected = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(URL.createObjectURL(file));
    setUploading(true);

    try {
      const base64File = await toBase64(file);
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileBase64: base64File }),
      });

      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Upload failed");
      }

      setImageUrl(data.url);
      await fetch(`/api/course/${course.courseId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseOutput: { ...output, imageUrl: data.url },
        }),
      });

      toast({ title: "Course banner updated", variant: "success" });
      if (refreshData) refreshData(true);
    } catch (err) {
      setSelectedFile(null);
      toast({ title: "Upload failed", description: err.message, variant: "error" });
    } finally {
      setUploading(false);
    }
  };

  const description =
    output?.description || output?.Description || "No description available";

  return (
    <div className="p-6 sm:p-8 glass rounded-2xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h2 className="font-extrabold text-2xl sm:text-3xl gradient-text">
              {output?.courseTitle || course?.name}
            </h2>
            <EditCourseBasicInfo course={course} refreshData={() => refreshData(true)} />
          </div>

          <p className="text-sm sm:text-base text-muted-foreground mt-3 leading-relaxed">
            {description}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 bg-indigo-500/10 text-indigo-500 dark:text-indigo-300 px-3 py-1.5 rounded-lg text-xs font-semibold">
              <Puzzle className="w-3.5 h-3.5" />
              {output?.category || course?.category}
            </span>
          </div>

          {course?.publish && (
            <Link href={`/course/${course.courseId}/start`} className="inline-block mt-6">
              <Button className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-6">
                <Play className="w-4 h-4 mr-2" />
                Start Learning
              </Button>
            </Link>
          )}
        </div>

        <div className="relative group">
          <label htmlFor="upload-image" className="cursor-pointer relative block">
            <Image
              src={selectedFile || imageUrl}
              width={600}
              height={340}
              className="w-full rounded-2xl h-64 object-cover border border-border"
              alt="Course cover"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl flex items-center justify-center">
              <span className="text-white text-sm font-medium bg-black/60 px-4 py-2 rounded-xl">
                {uploading ? "Uploading..." : "Change Cover"}
              </span>
            </div>
          </label>
          <Input
            type="file"
            id="upload-image"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={onFileSelected}
            disabled={uploading}
          />
        </div>
      </div>
    </div>
  );
}
