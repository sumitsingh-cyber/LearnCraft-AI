import { db } from "../../../../configs/db.server";
import { CourseList } from "../../../../configs/schema";
import { desc, eq } from "drizzle-orm";
import { apiError, apiSuccess } from "../../../../lib/api-response";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const pageIndex = Math.max(0, parseInt(searchParams.get("pageIndex") || "0", 10) || 0);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const category = (searchParams.get("category") || "").trim();
    const level = (searchParams.get("level") || "").trim();
    const limit = 9;

    const allPublished = await db
      .select({
        id: CourseList.id,
        courseId: CourseList.courseId,
        name: CourseList.name,
        category: CourseList.category,
        level: CourseList.level,
        Duration: CourseList.Duration,
        courseBanner: CourseList.courseBanner,
        userName: CourseList.userName,
        userProfileImage: CourseList.userProfileImage,
        noOfChapters: CourseList.noOfChapters,
        publish: CourseList.publish,
      })
      .from(CourseList)
      .where(eq(CourseList.publish, true))
      .orderBy(desc(CourseList.id));

    const filtered = allPublished.filter((c) => {
      if (search && !c.name.toLowerCase().includes(search) && !c.category.toLowerCase().includes(search)) {
        return false;
      }
      if (category && category !== "All" && c.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      if (level && level !== "All" && c.level.toLowerCase() !== level.toLowerCase()) {
        return false;
      }
      return true;
    });

    const offset = pageIndex * limit;
    const paged = filtered.slice(offset, offset + limit);

    return apiSuccess({
      courses: paged,
      total: filtered.length,
      pageIndex,
      hasMore: offset + limit < filtered.length,
    });
  } catch (error) {
    console.error("Error fetching explore courses:", error?.message);
    return apiError("Failed to fetch courses", 500);
  }
}
