"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, CheckCircle2, Flame, Trophy, AlertTriangle } from "lucide-react";

export default function LearningAnalytics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch("/api/progress")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data) setStats(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-card border border-border animate-pulse" />
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const cards = [
    {
      label: "Total Courses",
      value: stats.totalCourses ?? 0,
      icon: BookOpen,
      color: "text-indigo-500 bg-indigo-500/10",
    },
    {
      label: "Lessons Completed",
      value: stats.totalCompletedLessons ?? 0,
      icon: CheckCircle2,
      color: "text-emerald-500 bg-emerald-500/10",
    },
    {
      label: "Avg Quiz Score",
      value: `${stats.avgQuizScore ?? 0}%`,
      icon: Trophy,
      color: "text-amber-500 bg-amber-500/10",
    },
    {
      label: "Learning Streak",
      value: `${stats.currentStreak ?? 0}d`,
      icon: Flame,
      color: "text-rose-500 bg-rose-500/10",
    },
  ];

  const weekly = Array.isArray(stats.weeklyActivity) ? stats.weeklyActivity : [];
  const maxEvents = Math.max(
    1,
    ...weekly.map((d) => (d.lessons || 0) + (d.quizzes || 0))
  );

  return (
    <div className="space-y-6 mb-10">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="glass rounded-2xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">{c.label}</p>
                <p className="text-2xl sm:text-3xl font-extrabold mt-1">{c.value}</p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${c.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Activity Chart */}
        <div className="lg:col-span-2 glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base">Weekly Learning Activity</h3>
              <p className="text-xs text-muted-foreground">
                Completed lessons & quizzes over the past 7 days
              </p>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              Goal: {stats.dailyGoalMinutes || 30} min/day
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
            {weekly.map((day) => {
              const total = (day.lessons || 0) + (day.quizzes || 0);
              const heightPct = total > 0 ? Math.max(16, Math.round((total / maxEvents) * 100)) : 6;
              return (
                <div key={day.date} className="flex flex-col items-center gap-1.5 h-full justify-end">
                  <span className="text-[11px] font-semibold text-muted-foreground">
                    {total > 0 ? total : ""}
                  </span>
                  <div className="w-full max-w-[36px] bg-muted rounded-t-lg flex items-end h-20 overflow-hidden">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full rounded-t-lg transition-all ${
                        total > 0
                          ? "bg-gradient-to-t from-indigo-600 to-violet-500"
                          : "bg-muted-foreground/20"
                      }`}
                      title={`${day.label}: ${day.lessons} lessons, ${day.quizzes} quizzes`}
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground font-medium">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weak Topics / Focus Areas */}
        <div className="glass rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h3 className="font-bold text-base">Focus Areas</h3>
            </div>
            {stats.weakTopics && stats.weakTopics.length > 0 ? (
              <ul className="space-y-2">
                {stats.weakTopics.map((item) => (
                  <li
                    key={item.topic}
                    className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-muted/60 border border-border"
                  >
                    <span className="font-medium truncate pr-2">{item.topic}</span>
                    <span className="text-amber-500 font-semibold shrink-0">
                      {item.count} miss{item.count > 1 ? "es" : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-muted-foreground leading-relaxed">
                Complete chapter quizzes to identify weak topics and get targeted review recommendations.
              </p>
            )}
          </div>
          {stats.learningGoal && (
            <div className="mt-4 pt-3 border-t border-border">
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                Current Goal
              </p>
              <p className="text-xs font-medium mt-1 line-clamp-2">{stats.learningGoal}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
