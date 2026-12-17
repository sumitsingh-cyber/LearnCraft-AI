import { db } from "../../../configs/db.server";
import { CourseList, UserProgress } from "../../../configs/schema";
import { eq, or, desc } from "drizzle-orm";
import { requireAuthenticatedUser } from "../../../lib/auth";
import { apiError, apiSuccess } from "../../../lib/api-response";

export async function GET(req) {
  try {
    const user = await requireAuthenticatedUser();
    const { searchParams } = new URL(req.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const category = (searchParams.get("category") || "").trim();
    const level = (searchParams.get("level") || "").trim();

    const conditions = [];
    if (user.email) {
      conditions.push(eq(CourseList.createdBy, user.email));
      conditions.push(eq(CourseList.userName, user.email));
    }
    if (user.userId) {
      conditions.push(eq(CourseList.createdBy, user.userId));
    }

    const courses = await db
      .select({
        id: CourseList.id,
        courseId: CourseList.courseId,
        name: CourseList.name,
        category: CourseList.category,
        level: CourseList.level,
        includeVideo: CourseList.includeVideo,
        courseOutput: CourseList.courseOutput,
        createdBy: CourseList.createdBy,
        userName: CourseList.userName,
        userProfileImage: CourseList.userProfileImage,
        courseBanner: CourseList.courseBanner,
        publish: CourseList.publish,
        Duration: CourseList.Duration,
        noOfChapters: CourseList.noOfChapters,
      })
      .from(CourseList)
      .where(or(...conditions))
      .orderBy(desc(CourseList.id));

    let progressRows = [];
    try {
      progressRows = await db
        .select()
        .from(UserProgress)
        .where(eq(UserProgress.userId, user.userId));
    } catch {
      progressRows = [];
    }

    const completedByCourse = new Map();
    for (const row of progressRows) {
      if (row.completed) {
        const set = completedByCourse.get(row.courseId) || new Set();
        set.add(row.chapterIndex);
        completedByCourse.set(row.courseId, set);
      }
    }

    const enriched = courses
      .filter((c) => {
        if (
          search &&
          !c.name.toLowerCase().includes(search) &&
          !c.category.toLowerCase().includes(search)
        ) {
          return false;
        }
        if (category && category !== "All" && c.category.toLowerCase() !== category.toLowerCase()) {
          return false;
        }
        if (level && level !== "All" && c.level.toLowerCase() !== level.toLowerCase()) {
          return false;
        }
        return true;
      })
      .map((c) => {
        let totalChapters = Number(c.noOfChapters) || 0;
        try {
          const parsed = JSON.parse(c.courseOutput || "{}");
          const chCount = (parsed.chapters || parsed.Chapters || []).length;
          if (chCount > 0) totalChapters = chCount;
        } catch {
          // ignore
        }
        const completedCount = completedByCourse.get(c.courseId)?.size || 0;
        const progressPercent =
          totalChapters > 0 ? Math.min(100, Math.round((completedCount / totalChapters) * 100)) : 0;

        return {
          ...c,
          completedChapters: completedCount,
          totalChapters,
          progressPercent,
        };
      });

    return apiSuccess(enriched);
  } catch (error) {
    if (error?.status === 401) {
      return apiError("Authentication required", 401);
    }
    const msg = error?.message || "Failed to fetch courses";
    console.error("API Error fetching user courses:", msg);
    if (msg.includes("DATABASE_URL")) {
      return apiError("Database is not configured on the server (DATABASE_URL missing)", 503);
    }
    return apiError("Failed to fetch courses", 500);
  }
}
