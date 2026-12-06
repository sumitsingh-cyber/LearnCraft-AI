# LearnCraft AI

LearnCraft AI is a full-stack, AI-powered learning platform built with Next.js 15 (App Router), Clerk Authentication, Neon PostgreSQL + Drizzle ORM, Groq AI, YouTube Data API, and Cloudinary.

## Core Capabilities

- **AI Course Architect**: Multistep course generator with category, topic, learning goals, difficulty, duration, editable syllabus preview, and retry/recovery handling.
- **Course Learning Workspace**: Collapsible chapter sidebar, distraction-free focus mode, embedded YouTube lessons, rich Markdown + code snippets, keyboard navigation (`Alt + Left/Right`), and per-lesson completion tracking.
- **Course-Grounded AI Personal Tutor**: PostgreSQL-backed RAG retrieval scoped strictly to the authorized course, with source citations and Explain / Hint / Quiz-Me modes.
- **AI Study Assistant**: One-click lesson summaries, interactive flashcards, revision cheat-sheets, practice exercises, and persistent personal notes.
- **Adaptive Quiz Engine**: Difficulty-tuned MCQs with instant explanations, attempt history, and weak-topic identification.
- **Video Intelligence**: Extracts real YouTube transcripts (never fabricated) into summaries, topics, timestamped highlights (when offsets exist), study notes, and quizzes.
- **Learning Progress Intelligence**: Dashboard analytics, 7-day weekly activity chart, learning streaks, and customizable study goals.

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS v4, Radix UI, Lucide Icons
- **Auth**: Clerk (`@clerk/nextjs`) with route protection middleware and API ownership checks
- **Database**: Neon Serverless PostgreSQL + Drizzle ORM
- **AI**: Groq SDK (`openai/gpt-oss-120b` with bounded retry & `openai/gpt-oss-20b` fallback)
- **Media**: Cloudinary & YouTube Data API v3
- **Testing**: Vitest

## Local Development

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:
```bash
cp .env.example .env.local
```
> **Security Note**: `DATABASE_URL`, `GROQ_API_KEY`, `YOUTUBE_API_KEY`, `CLERK_SECRET_KEY`, and `CLOUDINARY_*` are server-only variables and must never use the `NEXT_PUBLIC_` prefix.

### 3. Push Database Schema
```bash
npm run db:push
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Build production bundle
- `npm run start` — Start production server
- `npm run lint` — Run ESLint
- `npm run test` — Run automated Vitest suite
- `npm run db:push` — Push Drizzle schema changes to PostgreSQL

## Key API Endpoints

- `GET /api/courses` — List authenticated user's courses with progress
- `GET /api/courses/explore` — Paginated, filterable published courses
- `GET|PUT|DELETE /api/course/[courseId]` — Course CRUD (owner-verified for mutations)
- `GET /api/course/[courseId]/full` — Merged course + chapter content
- `POST /api/chapters/[courseId]/generate` — Generate all chapters or regenerate a single `chapterIndex`, and ingest RAG chunks
- `POST /api/course/quiz` — Generate adaptive MCQs
- `GET|POST /api/quiz/attempts` — Quiz attempt history & weak-topic analytics
- `GET|POST /api/tutor` — Course-grounded AI Personal Tutor
- `GET|POST /api/study-assistant` — Summaries, flashcards, revision notes, and personal notes
- `GET|POST /api/progress` — Lesson completion, streaks, and weekly analytics
- `GET|PUT /api/preferences` — User learning goals & daily targets
- `POST /api/course/video-intel` — YouTube transcript & study material extraction
- `POST /api/upload` — Validated Cloudinary banner upload
