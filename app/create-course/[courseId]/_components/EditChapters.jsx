"use client";

import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "../../../../components/dialog";
import { Pencil } from "lucide-react";
import { Input } from "../../../../components/input";
import { Textarea } from "../../../../components/textarea";
import { Button } from "../../../../components/button";
import { DialogClose } from "@radix-ui/react-dialog";
import { useToast } from "../../../../components/Toast";

export default function EditChapters({ course, index, refreshData }) {
  const { toast } = useToast();

  let parsedOutput = {};
  try {
    parsedOutput = course?.courseOutput
      ? JSON.parse(course.courseOutput)
      : { chapters: [] };
  } catch {
    parsedOutput = { chapters: [] };
  }

  const chapters = parsedOutput.chapters || parsedOutput.Chapters || [];
  const chapter = chapters[index] || {};
  const [name, setName] = useState(chapter.chapterName || chapter.ChapterName || "");
  const [about, setAbout] = useState(chapter.about || "");

  useEffect(() => {
    setName(chapter.chapterName || chapter.ChapterName || "");
    setAbout(chapter.about || "");
  }, [course, index, chapter.chapterName, chapter.ChapterName, chapter.about]);

  const onUpdateHandler = async () => {
    try {
      const updatedChapters = [...chapters];
      updatedChapters[index] = { ...updatedChapters[index], chapterName: name, about };

      const updatedOutput = { ...parsedOutput, chapters: updatedChapters };

      const res = await fetch(`/api/course/${course.courseId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ courseOutput: updatedOutput }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Failed to update chapter");
      }

      toast({ title: "Chapter updated", variant: "success" });
      if (refreshData) refreshData();
    } catch (err) {
      toast({ title: "Update failed", description: err.message, variant: "error" });
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={`Edit chapter ${index + 1}`}
          className="p-2 hover:bg-accent rounded-lg text-muted-foreground hover:text-foreground transition-colors"
        >
          <Pencil className="w-4 h-4" />
        </button>
      </DialogTrigger>

      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Chapter Title & Description</DialogTitle>
          <DialogDescription>
            Update the details below and click Update to save your changes.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-3 space-y-3">
          <div>
            <label className="text-sm font-medium block mb-1">Chapter Title</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter chapter title"
            />
          </div>

          <div>
            <label className="text-sm font-medium block mb-1">Chapter Description</label>
            <Textarea
              className="h-36"
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="Enter chapter description"
            />
          </div>
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button onClick={onUpdateHandler}>Update</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
