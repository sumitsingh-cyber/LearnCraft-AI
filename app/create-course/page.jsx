"use client";

import React, { useContext, useState } from "react";
import {
  HiClipboardDocumentCheck,
  HiLightBulb,
  HiMiniSquares2X2,
  HiOutlineEye,
} from "react-icons/hi2";
import { RotateCcw, Sparkles, Check, AlertCircle } from "lucide-react";
import SelectCategory from "./_components/SelectCategory";
import TopicDescription from "./_components/TopicDescription";
import SelectOptions from "./_components/SelectOptions";
import UserInputContext from "../_context/UserInputContext";
import LoadingDialog from "./_components/LoadingDialog";
import { useUser } from "@clerk/nextjs";
import {
  createCourseRecord,
  generateCourseLayoutAction,
} from "./actions/saveCourse";
import { useRouter } from "next/navigation";
import { Button } from "../../components/button";
import { Input } from "../../components/input";
import { Textarea } from "../../components/textarea";
import { useToast } from "../../components/Toast";

export default function CreateCoursePage() {
  const stepperOptions = [
    { id: 1, name: "Category", icon: HiMiniSquares2X2 },
    { id: 2, name: "Topic & Goals", icon: HiLightBulb },
    { id: 3, name: "Options", icon: HiClipboardDocumentCheck },
    { id: 4, name: "Preview & Edit", icon: HiOutlineEye },
  ];

  const { userCourseInput, setUserCourseInput } = useContext(UserInputContext);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [previewLayout, setPreviewLayout] = useState(null);
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const checkStatus = () => {
    if (activeIndex === 0 && !userCourseInput?.category) return true;
    if (activeIndex === 1 && !userCourseInput?.topic?.trim()) return true;
    if (
      activeIndex === 2 &&
      (!userCourseInput?.Level ||
        !userCourseInput?.Duration ||
        !userCourseInput?.noOfChapters ||
        !userCourseInput?.DisplayVideo)
    ) {
      return true;
    }
    return false;
  };

  const generateOutline = async () => {
    if (!user) return;
    setLoading(true);
    setError(null);

    const prompt = `Generate a structured Course Tutorial. Output ONLY valid JSON with:
{
  "courseTitle": "string",
  "description": "string",
  "category": "${userCourseInput?.category}",
  "level": "${userCourseInput?.Level}",
  "prerequisites": ["string"],
  "learningObjectives": ["string"],
  "chapters": [{ "chapterName": "string", "about": "string", "duration": "string" }]
}
Details:
Category: ${userCourseInput?.category}
Topic: ${userCourseInput?.topic}
Description/Goals: ${userCourseInput?.description || "Comprehensive practical mastery"}
Level: ${userCourseInput?.Level}
Duration: ${userCourseInput?.Duration}
NoOfChapters: ${userCourseInput?.noOfChapters}`;

    try {
      const generation = await generateCourseLayoutAction(prompt);
      if (!generation?.ok) {
        throw new Error(generation?.error || "Course generation failed.");
      }

      const cleanText = generation.content
        .replace(/^```(?:json)?\s*|\s*```$/gi, "")
        .trim();
      const parsed = JSON.parse(cleanText);
      if (!parsed || !Array.isArray(parsed.chapters) || parsed.chapters.length === 0) {
        throw new Error("AI returned an incomplete outline. Please retry.");
      }

      setPreviewLayout(parsed);
      setActiveIndex(3);
      toast({
        title: "Outline generated",
        description: "Review and edit your chapters before saving.",
        variant: "success",
      });
    } catch (err) {
      console.error("Error generating course:", err);
      setError(err?.message || "Course generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveCourse = async () => {
    if (!user || !previewLayout) return;
    setSaving(true);
    setError(null);

    const userInfo = {
      emailAddress: user.primaryEmailAddress?.emailAddress || "",
      userName: user.fullName || user.firstName || "Learner",
      userProfileImage: user.imageUrl || "",
    };

    try {
      const saveResult = await createCourseRecord(
        previewLayout,
        userCourseInput,
        userInfo
      );
      if (!saveResult?.ok || !saveResult.course?.courseId) {
        throw new Error(saveResult?.error || "Failed to save course.");
      }
      toast({
        title: "Course saved",
        description: "Redirecting to your course builder...",
        variant: "success",
      });
      router.replace(`/create-course/${saveResult.course.courseId}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateChapterField = (idx, field, value) => {
    setPreviewLayout((prev) => {
      if (!prev) return prev;
      const nextChapters = [...(prev.chapters || [])];
      nextChapters[idx] = { ...nextChapters[idx], [field]: value };
      return { ...prev, chapters: nextChapters };
    });
  };

  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="glass p-8 rounded-2xl text-center animate-pulse">
          <p className="text-muted-foreground">Loading workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1 text-xs font-semibold text-indigo-500 dark:text-indigo-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            AI Course Architect
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Create Your <span className="gradient-text">Custom Course</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Configure your topic, preview the AI curriculum, and customize chapters before saving.
          </p>
        </div>

        {/* Stepper */}
        <div className="relative mb-10">
          <div className="hidden sm:block absolute top-6 left-[12%] right-[12%] h-[2px] bg-border" />
          <div
            className="hidden sm:block absolute top-6 left-[12%] h-[2px] bg-gradient-to-r from-indigo-600 to-violet-600 transition-all duration-500"
            style={{ width: `${(activeIndex / (stepperOptions.length - 1)) * 76}%` }}
          />
          <div className="grid grid-cols-4 gap-2 relative z-10">
            {stepperOptions.map((item, index) => {
              const Icon = item.icon;
              const isDone = activeIndex > index;
              const isActive = activeIndex === index;
              return (
                <div key={item.id} className="flex flex-col items-center gap-2 text-center">
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center border transition-all ${
                      isActive || isDone
                        ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white border-indigo-500 shadow-md"
                        : "bg-card text-muted-foreground border-border"
                    }`}
                  >
                    {isDone ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      isActive || isDone ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Step Content */}
        <div className="glass rounded-3xl p-6 sm:p-8 mb-6">
          {activeIndex === 0 && <SelectCategory />}
          {activeIndex === 1 && <TopicDescription />}
          {activeIndex === 2 && <SelectOptions />}
          {activeIndex === 3 && previewLayout && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
                <div>
                  <h2 className="text-xl font-bold">Preview & Edit Curriculum</h2>
                  <p className="text-xs text-muted-foreground">
                    Adjust the title, description, or any chapter before saving.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generateOutline}
                  disabled={loading}
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Regenerate Outline
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    Course Title
                  </label>
                  <Input
                    value={previewLayout.courseTitle || ""}
                    onChange={(e) =>
                      setPreviewLayout((p) => ({ ...p, courseTitle: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-muted-foreground block mb-1">
                    Course Description
                  </label>
                  <Textarea
                    rows={2}
                    value={previewLayout.description || ""}
                    onChange={(e) =>
                      setPreviewLayout((p) => ({ ...p, description: e.target.value }))
                    }
                  />
                </div>
              </div>

              {Array.isArray(previewLayout.learningObjectives) &&
                previewLayout.learningObjectives.length > 0 && (
                  <div className="p-4 rounded-2xl bg-muted/50 border border-border">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-2">
                      Learning Objectives
                    </h3>
                    <ul className="space-y-1 text-sm text-muted-foreground list-disc list-inside">
                      {previewLayout.learningObjectives.map((obj, idx) => (
                        <li key={idx}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                )}

              <div className="space-y-3">
                <h3 className="text-sm font-bold">
                  Chapters ({previewLayout.chapters?.length || 0})
                </h3>
                {(previewLayout.chapters || []).map((ch, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-card border border-border space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-indigo-500">
                        Chapter {idx + 1}
                      </span>
                      <span className="text-xs text-muted-foreground">{ch.duration}</span>
                    </div>
                    <Input
                      value={ch.chapterName || ""}
                      onChange={(e) => updateChapterField(idx, "chapterName", e.target.value)}
                      placeholder="Chapter title"
                    />
                    <Textarea
                      rows={2}
                      value={ch.about || ""}
                      onChange={(e) => updateChapterField(idx, "about", e.target.value)}
                      placeholder="Chapter summary"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Error & Recovery */}
        {error && (
          <div className="mb-6 p-4 rounded-2xl border border-rose-500/40 bg-rose-500/10 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 text-sm text-rose-500 dark:text-rose-300">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
            <Button size="sm" variant="outline" onClick={generateOutline} disabled={loading}>
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
              Retry
            </Button>
          </div>
        )}

        {/* Controls */}
        <div className="flex justify-between items-center">
          <Button
            variant="outline"
            disabled={activeIndex === 0 || loading || saving}
            onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
          >
            ← Previous
          </Button>

          {activeIndex < 2 && (
            <Button
              disabled={checkStatus()}
              onClick={() => setActiveIndex((i) => i + 1)}
              className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
            >
              Next →
            </Button>
          )}

          {activeIndex === 2 && (
            <Button
              onClick={generateOutline}
              disabled={checkStatus() || loading}
              className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              {loading ? "Generating Outline..." : "Generate Course Preview"}
            </Button>
          )}

          {activeIndex === 3 && (
            <Button
              onClick={handleSaveCourse}
              disabled={saving || loading}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white"
            >
              {saving ? "Saving Course..." : "Save & Build Lessons →"}
            </Button>
          )}
        </div>
      </div>

      <LoadingDialog loading={loading} />
    </div>
  );
}
