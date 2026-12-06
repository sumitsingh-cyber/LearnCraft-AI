"use client";

import React from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { Button } from "../../../components/button";

export default function AddCourse() {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  if (!isLoaded) {
    return <div className="h-16 rounded-2xl bg-card border border-border animate-pulse" />;
  }

  return (
    <div className="glass rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Hello, <span className="gradient-text">{user?.firstName || user?.fullName || "Learner"}</span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Build an AI-crafted course, practice with adaptive quizzes, and track your mastery.
        </p>
      </div>
      <Button
        onClick={() => router.push("/create-course")}
        className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-md shadow-indigo-500/20 shrink-0"
      >
        <Sparkles className="w-4 h-4 mr-2" />
        Create AI Course
      </Button>
    </div>
  );
}
