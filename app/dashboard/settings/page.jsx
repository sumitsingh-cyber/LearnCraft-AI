"use client";

import React, { useEffect, useState } from "react";
import { Loader2, Save, Target } from "lucide-react";
import { Button } from "../../../components/button";
import { Input } from "../../../components/input";
import { Textarea } from "../../../components/textarea";
import { useToast } from "../../../components/Toast";

export default function SettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [learningGoal, setLearningGoal] = useState("");
  const [preferredLevel, setPreferredLevel] = useState("Beginner");
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(30);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    fetch("/api/preferences")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.preferences) {
          setLearningGoal(data.preferences.learningGoal || "");
          setPreferredLevel(data.preferences.preferredLevel || "Beginner");
          setDailyGoalMinutes(data.preferences.dailyGoalMinutes || 30);
          setStreak(data.preferences.currentStreak || 0);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/preferences", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          learningGoal,
          preferredLevel,
          dailyGoalMinutes: Number(dailyGoalMinutes),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save preferences");
      toast({
        title: "Preferences saved",
        description: "Your learning goals and daily target have been updated.",
        variant: "success",
      });
    } catch (err) {
      toast({ title: "Save failed", description: err.message, variant: "error" });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-64 rounded-2xl bg-card border border-border animate-pulse" />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Learning Goals & Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Personalize your default difficulty, daily study target, and learning roadmap.
        </p>
      </div>

      <form onSubmit={handleSave} className="glass rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between p-4 rounded-xl bg-muted/50 border border-border">
          <div className="flex items-center gap-3">
            <Target className="w-5 h-5 text-indigo-500" />
            <div>
              <p className="text-sm font-semibold">Current Streak</p>
              <p className="text-xs text-muted-foreground">Complete a lesson daily to grow it</p>
            </div>
          </div>
          <span className="text-xl font-extrabold text-indigo-500">{streak} days</span>
        </div>

        <div className="space-y-2">
          <label htmlFor="learning-goal" className="text-sm font-semibold block">
            Primary Learning Goal
          </label>
          <Textarea
            id="learning-goal"
            value={learningGoal}
            onChange={(e) => setLearningGoal(e.target.value)}
            placeholder="e.g., Become proficient in TypeScript, PostgreSQL, and applied AI systems"
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="preferred-level" className="text-sm font-semibold block">
              Preferred Difficulty
            </label>
            <select
              id="preferred-level"
              value={preferredLevel}
              onChange={(e) => setPreferredLevel(e.target.value)}
              className="w-full h-10 rounded-md border border-input bg-card px-3 text-sm"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="daily-goal" className="text-sm font-semibold block">
              Daily Study Target (minutes)
            </label>
            <Input
              id="daily-goal"
              type="number"
              min={10}
              max={240}
              value={dailyGoalMinutes}
              onChange={(e) => setDailyGoalMinutes(e.target.value)}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" /> Save Preferences
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
