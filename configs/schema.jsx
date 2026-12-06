import {
  pgTable,
  serial,
  varchar,
  text,
  boolean,
  json,
  integer,
  timestamp,
} from "drizzle-orm/pg-core";

// Courses table
export const CourseList = pgTable("course_list", {
  id: serial("id").primaryKey(),
  courseId: varchar("courseId").notNull(),
  name: varchar("name").notNull(),
  category: varchar("category").notNull(),
  level: varchar("level").notNull(),
  includeVideo: varchar("includeVideo").notNull().default("Yes"),
  courseOutput: text("courseOutput").notNull(),
  createdBy: varchar("createdBy").notNull(),
  userName: varchar("userName").notNull(),
  userProfileImage: varchar("userProfileImage").notNull(),
  courseBanner: varchar("courseBanner").default(
    "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=1200&q=80"
  ),
  publish: boolean("publish").default(false),
  Duration: varchar("duration").notNull().default("1 Hour"),
  noOfChapters: varchar("noOfChapters").notNull().default("0"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").defaultNow(),
});

// Chapters table — supports multiple videos
export const Chapters = pgTable("chapters", {
  id: serial("id").primaryKey(),
  courseId: varchar("courseId").notNull(),
  content: json("content").notNull(),
  userName: varchar("userName").notNull(),
  videoId: varchar("videoId").default(null),
  chapterIndex: integer("chapterIndex").default(0),
  createdAt: timestamp("createdAt").defaultNow(),
});

// User learning progress per chapter
export const UserProgress = pgTable("user_progress", {
  id: serial("id").primaryKey(),
  userId: varchar("userId").notNull(),
  userEmail: varchar("userEmail"),
  courseId: varchar("courseId").notNull(),
  chapterIndex: integer("chapterIndex").notNull(),
  completed: boolean("completed").default(true).notNull(),
  timeSpentSeconds: integer("timeSpentSeconds").default(0).notNull(),
  completedAt: timestamp("completedAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

// Adaptive quiz attempts & analytics
export const QuizAttempts = pgTable("quiz_attempts", {
  id: serial("id").primaryKey(),
  userId: varchar("userId").notNull(),
  courseId: varchar("courseId"),
  chapterIndex: integer("chapterIndex"),
  topic: varchar("topic").notNull(),
  difficulty: varchar("difficulty").notNull().default("Beginner"),
  score: integer("score").notNull(),
  totalQuestions: integer("totalQuestions").notNull(),
  weakTopics: json("weakTopics"),
  answers: json("answers"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// AI Personal Tutor conversation history
export const TutorConversations = pgTable("tutor_conversations", {
  id: serial("id").primaryKey(),
  userId: varchar("userId").notNull(),
  courseId: varchar("courseId").notNull(),
  chapterIndex: integer("chapterIndex").default(0).notNull(),
  role: varchar("role").notNull(),
  message: text("message").notNull(),
  sources: json("sources"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Study notes, AI summaries, and flashcards
export const StudyArtifacts = pgTable("study_artifacts", {
  id: serial("id").primaryKey(),
  userId: varchar("userId").notNull(),
  courseId: varchar("courseId").notNull(),
  chapterIndex: integer("chapterIndex").default(0).notNull(),
  type: varchar("type").notNull(),
  title: varchar("title"),
  content: text("content").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

// User learning goals & streak preferences
export const UserPreferences = pgTable("user_preferences", {
  id: serial("id").primaryKey(),
  userId: varchar("userId").notNull().unique(),
  learningGoal: text("learningGoal"),
  preferredLevel: varchar("preferredLevel").default("Beginner"),
  dailyGoalMinutes: integer("dailyGoalMinutes").default(30),
  currentStreak: integer("currentStreak").default(0),
  lastActiveDate: varchar("lastActiveDate"),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

// Course-grounded RAG chunks
export const CourseChunks = pgTable("course_chunks", {
  id: serial("id").primaryKey(),
  courseId: varchar("courseId").notNull(),
  chapterIndex: integer("chapterIndex").default(0).notNull(),
  chapterTitle: varchar("chapterTitle").notNull(),
  sectionTitle: varchar("sectionTitle"),
  chunkIndex: integer("chunkIndex").default(0).notNull(),
  content: text("content").notNull(),
  keywords: text("keywords"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
