import { db } from "../../../configs/db.server";
import { UserProgress, UserPreferences, QuizAttempts, CourseList } from "../../../configs/schema";
import { and, desc, eq, or } from "drizzle-orm";
import { requireAuthenticatedUser } from "../../../lib/auth";
import { validateCourseId } from "../../../lib/validation";
import { apiError, apiSuccess } from "../../../lib/api-response";

function getIsoDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export async function GET(req) {
  try {
    const user = await requireAuthenticatedUser();
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");

    let progressRows = [];
    try {
      progressRows = await db
        .select()
        .from(UserProgress)
        .where(eq(UserProgress.userId, user.userId))
        .orderBy(desc(UserProgress.updatedAt));
    } catch {
      progressRows = [];
    }

    if (courseId) {
      const completedChapters = progressRows
        .filter((r) => r.courseId === courseId && r.completed)
        .map((r) => r.chapterIndex);
      return apiSuccess({ courseId, completedChapters });
    }

    const userConditions = [];
    if (user.email) {
      userConditions.push(eq(CourseList.createdBy, user.email));
      userConditions.push(eq(CourseList.userName, user.email));
    }
    if (user.userId) userConditions.push(eq(CourseList.createdBy, user.userId));

    let userCourses = [];
    try {
      userCourses = await db
        .select({ id: CourseList.id })
        .from(CourseList)
        .where(or(...userConditions));
    } catch (dbErr) {
      if (dbErr?.message?.includes("DATABASE_URL")) {
        return apiError("Database is not configured on the server (DATABASE_URL missing)", 503);
      }
      userCourses = [];
    }

    let prefs = null;
    try {
      const prefRows = await db
        .select()
        .from(UserPreferences)
        .where(eq(UserPreferences.userId, user.userId));
      prefs = prefRows[0] || null;
    } catch {
      prefs = null;
    }

    let quizRows = [];
    try {
      quizRows = await db
        .select()
        .from(QuizAttempts)
        .where(eq(QuizAttempts.userId, user.userId))
        .orderBy(desc(QuizAttempts.createdAt));
    } catch {
      quizRows = [];
    }

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = getIsoDate(d);
      const label = d.toLocaleDateString("en-US", { weekday: "short" });
      days.push({ date: iso, label, lessons: 0, quizzes: 0 });
    }

    for (const p of progressRows) {
      if (!p.completedAt) continue;
      const iso = getIsoDate(new Date(p.completedAt));
      const entry = days.find((d) => d.date === iso);
      if (entry) entry.lessons += 1;
    }

    for (const q of quizRows) {
      if (!q.createdAt) continue;
      const iso = getIsoDate(new Date(q.createdAt));
      const entry = days.find((d) => d.date === iso);
      if (entry) entry.quizzes += 1;
    }

    const totalCompletedLessons = progressRows.filter((p) => p.completed).length;
    const avgQuizScore =
      quizRows.length > 0
        ? Math.round(
            (quizRows.reduce((acc, q) => acc + q.score / Math.max(1, q.totalQuestions), 0) /
              quizRows.length) *
              100
          )
        : 0;

    const weakTopicMap = {};
    for (const q of quizRows) {
      if (Array.isArray(q.weakTopics)) {
        for (const wt of q.weakTopics) {
          weakTopicMap[wt] = (weakTopicMap[wt] || 0) + 1;
        }
      }
    }

    const weakTopics = Object.entries(weakTopicMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic, count]) => ({ topic, count }));

    return apiSuccess({
      totalCourses: userCourses.length,
      totalCompletedLessons,
      totalQuizzes: quizRows.length,
      avgQuizScore,
      currentStreak: prefs?.currentStreak || 0,
      dailyGoalMinutes: prefs?.dailyGoalMinutes || 30,
      learningGoal: prefs?.learningGoal || "",
      weeklyActivity: days,
      weakTopics,
    });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Progress GET error:", err?.message);
    return apiError("Failed to fetch learning analytics", 500);
  }
}

export async function POST(req) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await req.json();
    const courseId = body.courseId;
    const chapterIndex = Math.max(0, parseInt(body.chapterIndex, 10) || 0);
    const completed = body.completed !== false;
    const timeSpentSeconds = Math.max(0, parseInt(body.timeSpentSeconds, 10) || 0);

    if (!validateCourseId(courseId)) {
      return apiError("Valid courseId is required", 400);
    }

    const existing = await db
      .select()
      .from(UserProgress)
      .where(
        and(
          eq(UserProgress.userId, user.userId),
          eq(UserProgress.courseId, courseId),
          eq(UserProgress.chapterIndex, chapterIndex)
        )
      );

    if (existing.length > 0) {
      await db
        .update(UserProgress)
        .set({
          completed,
          timeSpentSeconds: existing[0].timeSpentSeconds + timeSpentSeconds,
          completedAt: completed ? new Date() : existing[0].completedAt,
          updatedAt: new Date(),
        })
        .where(eq(UserProgress.id, existing[0].id));
    } else {
      await db.insert(UserProgress).values({
        userId: user.userId,
        userEmail: user.email,
        courseId,
        chapterIndex,
        completed,
        timeSpentSeconds,
      });
    }

    const today = getIsoDate();
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = getIsoDate(yesterdayDate);

    const prefRows = await db
      .select()
      .from(UserPreferences)
      .where(eq(UserPreferences.userId, user.userId));

    if (prefRows.length === 0) {
      await db.insert(UserPreferences).values({
        userId: user.userId,
        currentStreak: 1,
        lastActiveDate: today,
      });
    } else {
      const pref = prefRows[0];
      if (pref.lastActiveDate !== today) {
        const nextStreak = pref.lastActiveDate === yesterday ? (pref.currentStreak || 0) + 1 : 1;
        await db
          .update(UserPreferences)
          .set({ currentStreak: nextStreak, lastActiveDate: today, updatedAt: new Date() })
          .where(eq(UserPreferences.id, pref.id));
      }
    }

    const allCompleted = await db
      .select()
      .from(UserProgress)
      .where(
        and(
          eq(UserProgress.userId, user.userId),
          eq(UserProgress.courseId, courseId),
          eq(UserProgress.completed, true)
        )
      );

    return apiSuccess({
      success: true,
      completedChapters: allCompleted.map((r) => r.chapterIndex),
    });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Progress POST error:", err?.message);
    return apiError("Failed to update progress", 500);
  }
}
