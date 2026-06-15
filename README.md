# LearnCraft AI ⚡

LearnCraft AI is a state-of-the-art, AI-powered learning platform that builds complete, customized educational courses in seconds from a single prompt. 

Deploy complete courses with high-quality video tutorials, detailed lesson content, study notes, flashcards, and interactive quizzes.

## 🚀 Live Demo
Visit the live platform here: **[https://learncraft-ai.vercel.app](https://learncraft-ai.vercel.app)**

---

## ✨ Features
* **AI Course Builder**: Instantly generates structural curriculum, chapters, and topics based on your category, level, and duration preferences.
* **Smart Video Integration**: Searches and integrates related educational video resources for every single chapter.
* **Auto-Fallback Engine**: Employs an intelligent API handler with retry backoffs and automatic fallback models (`llama-3.1-8b-instant`) to prevent API rate-limits.
* **Interactive Quizzes**: Generates test questions for every chapter so users can assess their understanding.
* **Mobile Ready**: Built-in Capacitor configuration to package as native iOS and Android apps.

---

## 🛠️ Tech Stack
* **Framework**: Next.js 15 (React 19)
* **Styling**: Tailwind CSS v4
* **AI Engine**: Groq SDK (`llama-3.3-70b-versatile` & `llama-3.1-8b-instant` fallback)
* **Database**: Neon Serverless PostgreSQL with Drizzle ORM
* **Authentication**: Clerk Auth
* **Media Storage**: Cloudinary API (for course banners)
* **Mobile Wrap**: Capacitor CLI (iOS / Android)

---

## 📦 Setup & Installation

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/sumitsingh-cyber/LearnCraft-AI.git
cd LearnCraft-AI
npm install
```

### 2. Configure Environment Variables
Create a `.env` or `.env.local` file in the root directory and add the following keys:
```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Neon Database Connection
NEXT_PUBLIC_DATABASE_URL=your_postgresql_database_url

# Groq API Key
NEXT_PUBLIC_GROQ_API_KEY=your_groq_api_key

# YouTube API Key
NEXT_PUBLIC_YOUTUBE_API_KEY=your_google_youtube_api_key

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Host details
NEXT_PUBLIC_HOST_NAME=http://localhost:3000
```

### 3. Migrate the Database Schema
Push the schemas to your Neon database using Drizzle Kit:
```bash
npm run db:push
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application locally.
