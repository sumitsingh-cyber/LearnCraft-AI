"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  BrainCircuit,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  FileText,
  Layers,
  PlayCircle,
  Sparkles,
  Target,
  Video,
  Zap,
} from "lucide-react";
import { Button } from "../../components/button";

const DEMO_TABS = [
  {
    id: "builder",
    label: "1. AI Course Architect",
    badge: "Multistep Wizard",
    title: "Turn any topic into a structured curriculum",
    description:
      "Specify your category, learning goal, difficulty, and duration. Review and edit every chapter before generating lessons.",
    preview: {
      courseTitle: "Full-Stack TypeScript & Next.js 15",
      level: "Intermediate",
      duration: "2 Hours • 5 Chapters",
      objectives: [
        "Design type-safe App Router APIs & Server Actions",
        "Model PostgreSQL schemas with Drizzle ORM",
        "Deploy production-ready full-stack apps",
      ],
      chapters: [
        { name: "1. App Router & Server Components", time: "22 mins" },
        { name: "2. Type-Safe APIs & Input Validation", time: "25 mins" },
        { name: "3. PostgreSQL & Drizzle Migrations", time: "28 mins" },
      ],
    },
  },
  {
    id: "workspace",
    label: "2. Lesson Workspace",
    badge: "Video + Notes + Study Tools",
    title: "Distraction-free learning with integrated tools",
    description:
      "Watch curated YouTube lessons alongside structured Markdown guides, code snippets, personal notes, and AI-generated flashcards.",
    preview: {
      courseTitle: "Lesson 2: Type-Safe APIs & Validation",
      level: "Interactive Markdown",
      duration: "In Progress • 60% Complete",
      objectives: [
        "Embedded YouTube player with fallback handling",
        "AI-generated revision cheat-sheets & flashcards",
        "Persistent personal notes saved per lesson",
      ],
      chapters: [
        { name: "Summary & Key Takeaways", time: "Ready" },
        { name: "6 Interactive Flashcards", time: "Generated" },
        { name: "Personal Lesson Notes", time: "Auto-saved" },
      ],
    },
  },
  {
    id: "tutor",
    label: "3. AI Tutor & Adaptive Quiz",
    badge: "Course-Grounded RAG",
    title: "Ask questions grounded in your actual course",
    description:
      "Your AI Personal Tutor retrieves relevant lesson chunks, cites sources, gives step-by-step hints, and tracks weak topics in quizzes.",
    preview: {
      courseTitle: "AI Personal Tutor + Quiz Engine",
      level: "Grounded Answers",
      duration: "Source Citations Included",
      objectives: [
        "Explain, Hint, and Quiz-Me tutoring modes",
        "Immediate explanations on every quiz answer",
        "Weak-topic detection & streak analytics",
      ],
      chapters: [
        { name: "Q: Why use Server Actions vs API routes?", time: "[Source 1]" },
        { name: "Quiz Score: 4/5 (80%) • Weak: Caching", time: "Saved" },
        { name: "Next Step: Review Chapter 3 Notes", time: "Recommended" },
      ],
    },
  },
];

const FEATURES = [
  {
    icon: Layers,
    title: "Smart Course Generation",
    desc: "Generate structured roadmaps with prerequisites, learning objectives, chapters, and editable outlines.",
    accent: "from-indigo-500 to-blue-500",
  },
  {
    icon: Bot,
    title: "Course-Grounded AI Tutor",
    desc: "Chat with a personal tutor that retrieves context from your exact lesson material and cites its sources.",
    accent: "from-violet-500 to-indigo-500",
  },
  {
    icon: BrainCircuit,
    title: "Adaptive Quiz Engine",
    desc: "Difficulty-tuned MCQs with instant explanations, attempt history, and weak-topic identification.",
    accent: "from-blue-500 to-cyan-500",
  },
  {
    icon: Video,
    title: "Video Intelligence",
    desc: "Extract real YouTube transcripts into structured study notes, key topics, timestamps, and practice quizzes.",
    accent: "from-indigo-500 to-purple-500",
  },
  {
    icon: FileText,
    title: "AI Study Assistant",
    desc: "Create one-click lesson summaries, interactive flashcards, revision cheat-sheets, and personal notes.",
    accent: "from-purple-500 to-pink-500",
  },
  {
    icon: Target,
    title: "Learning Analytics",
    desc: "Track completed lessons, daily study streaks, weekly activity charts, and personalized next steps.",
    accent: "from-emerald-500 to-teal-500",
  },
];

const SAMPLE_COURSES = [
  {
    title: "Modern Python for Data Engineering",
    category: "Programming",
    level: "Beginner",
    chapters: "6 Chapters",
    duration: "2 Hours",
    summary: "Master data pipelines, pandas transformations, and clean Python testing patterns.",
  },
  {
    title: "Applied Machine Learning Foundations",
    category: "AI & Data",
    level: "Intermediate",
    chapters: "8 Chapters",
    duration: "3+ Hours",
    summary: "Understand supervised models, evaluation metrics, feature engineering, and deployment.",
  },
  {
    title: "UI/UX Design Systems with Tailwind",
    category: "Creative",
    level: "Beginner",
    chapters: "5 Chapters",
    duration: "1.5 Hours",
    summary: "Build accessible, responsive component libraries with consistent spacing and color tokens.",
  },
];

const FAQS = [
  {
    q: "How does LearnCraft AI generate a complete course?",
    a: "You choose a category, topic, learning goal, difficulty, and duration. Our Groq-powered AI creates an editable syllabus first so you can customize chapters before generating full lessons, code examples, and curated YouTube videos.",
  },
  {
    q: "How does the AI Personal Tutor avoid hallucinating?",
    a: "LearnCraft AI indexes your course chapters into PostgreSQL-backed retrieval chunks scoped strictly to your course. The tutor cites matched lesson sections and explicitly tells you when a question goes beyond the course material.",
  },
  {
    q: "Does Video Intelligence work on any YouTube video?",
    a: "Video Intelligence fetches real captions/transcripts from YouTube. If a video does not have accessible captions, LearnCraft AI clearly reports that captions are unavailable instead of fabricating a transcript.",
  },
  {
    q: "Can I edit courses and track my progress?",
    a: "Yes. You can edit course titles, descriptions, banners, and individual chapters, regenerate specific lessons, mark lessons complete, save personal notes, and review quiz attempt history from your dashboard.",
  },
];

export default function Hero() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("builder");
  const [openFaq, setOpenFaq] = useState(0);

  const currentDemo = DEMO_TABS.find((t) => t.id === activeTab) || DEMO_TABS[0];

  return (
    <div className="bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-[-15%] left-[10%] w-[420px] h-[420px] rounded-full bg-indigo-500/15 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[10%] w-[380px] h-[380px] rounded-full bg-violet-500/15 blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-4 py-1.5 text-xs font-semibold text-indigo-500 dark:text-indigo-300 mb-6">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI-Powered Learning Workspace</span>
            </div>

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08]">
              Turn any topic into a{" "}
              <span className="gradient-text">complete interactive course</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              Generate structured curricula, watch curated video lessons, chat with a
              course-grounded AI tutor, create flashcards, and master topics with adaptive quizzes.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Button
                size="lg"
                onClick={() => router.push("/dashboard")}
                className="w-full sm:w-auto px-7 py-6 text-base font-semibold bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-lg shadow-indigo-500/25 rounded-xl"
              >
                Start Building Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
              <Link href="/dashboard/explore" className="w-full sm:w-auto">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto px-7 py-6 text-base font-semibold rounded-xl"
                >
                  <Compass className="w-4 h-4 mr-2" />
                  Explore Courses
                </Button>
              </Link>
            </div>
          </div>

          {/* Interactive Product Demo */}
          <div className="mt-14 max-w-5xl mx-auto">
            <div className="flex flex-wrap justify-center gap-2 mb-5" role="tablist" aria-label="Product workflow preview">
              {DEMO_TABS.map((tab) => {
                const active = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border ${
                      active
                        ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/25"
                        : "bg-card text-muted-foreground border-border hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="glass rounded-3xl p-6 sm:p-8 border border-border shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 space-y-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-300 border border-indigo-500/20">
                    <Zap className="w-3.5 h-3.5" />
                    {currentDemo.badge}
                  </span>
                  <h2 className="text-2xl font-bold tracking-tight">{currentDemo.title}</h2>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {currentDemo.description}
                  </p>
                  <ul className="space-y-2.5 pt-2">
                    {currentDemo.preview.objectives.map((obj, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{obj}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="lg:col-span-7 bg-background/80 border border-border rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
                    <div>
                      <p className="text-xs font-medium text-indigo-500 dark:text-indigo-400">
                        {currentDemo.preview.level}
                      </p>
                      <h3 className="font-bold text-base sm:text-lg">
                        {currentDemo.preview.courseTitle}
                      </h3>
                    </div>
                    <span className="text-xs font-medium text-muted-foreground bg-muted px-3 py-1 rounded-full whitespace-nowrap">
                      {currentDemo.preview.duration}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {currentDemo.preview.chapters.map((ch, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-card border border-border"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <PlayCircle className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span className="text-sm font-medium truncate">{ch.name}</span>
                        </div>
                        <span className="text-xs text-muted-foreground flex items-center gap-1 shrink-0">
                          <Clock className="w-3 h-3" />
                          {ch.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 border-t border-border/60 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Everything you need to <span className="gradient-text">learn faster</span>
            </h2>
            <p className="mt-3 text-muted-foreground">
              Built as a complete AI learning system — from curriculum design to retention.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="glass rounded-2xl p-6 card-hover">
                  <div
                    className={`w-11 h-11 rounded-xl bg-gradient-to-br ${f.accent} flex items-center justify-center text-white mb-4 shadow-md`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 border-t border-border/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              From prompt to mastery in <span className="gradient-text">3 simple steps</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: "01",
                title: "Design Your Curriculum",
                desc: "Choose your category, topic, learning goal, difficulty level, and duration. Preview and edit the AI-generated outline.",
              },
              {
                step: "02",
                title: "Generate Rich Lessons",
                desc: "Build full chapter tutorials with Markdown explanations, code snippets, curated YouTube videos, and RAG indexing.",
              },
              {
                step: "03",
                title: "Learn, Practice & Track",
                desc: "Study with your AI Personal Tutor, flashcards, and adaptive quizzes while tracking streaks and weak topics.",
              },
            ].map((item) => (
              <div key={item.step} className="glass rounded-2xl p-7 relative overflow-hidden">
                <span className="text-5xl font-black text-indigo-500/15 absolute top-4 right-5 select-none">
                  {item.step}
                </span>
                <div className="text-xs font-bold uppercase tracking-wider text-indigo-500 mb-2">
                  Step {item.step}
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample Course Previews */}
      <section id="previews" className="py-20 border-t border-border/60 bg-muted/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Sample Course <span className="gradient-text">Blueprints</span>
              </h2>
              <p className="mt-2 text-muted-foreground">
                Examples of structured curricula you can generate and customize in seconds.
              </p>
            </div>
            <Link href="/dashboard/explore">
              <Button variant="outline">Browse Community Courses</Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_COURSES.map((course, idx) => (
              <div key={idx} className="glass rounded-2xl p-6 flex flex-col justify-between card-hover">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-500 dark:text-indigo-300">
                      {course.category}
                    </span>
                    <span className="text-xs text-muted-foreground">{course.level}</span>
                  </div>
                  <h3 className="font-bold text-lg mb-2">{course.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{course.summary}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground">
                  <span>{course.chapters}</span>
                  <span>{course.duration}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 border-t border-border/60">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold tracking-tight text-center mb-10">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="glass rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left font-semibold text-base hover:bg-accent/40 transition-colors"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 transition-transform ${
                        isOpen ? "rotate-180 text-indigo-500" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-5 text-sm text-muted-foreground leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-10 bg-card/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-semibold text-foreground">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>LearnCraft AI</span>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link href="/dashboard" className="hover:text-foreground">Dashboard</Link>
            <Link href="/create-course" className="hover:text-foreground">Create Course</Link>
            <Link href="/dashboard/explore" className="hover:text-foreground">Explore</Link>
            <Link href="/dashboard/video-intel" className="hover:text-foreground">Video Intel</Link>
          </div>
          <p className="text-xs">© {new Date().getFullYear()} LearnCraft AI. Built with Next.js & Groq.</p>
        </div>
      </footer>
    </div>
  );
}
