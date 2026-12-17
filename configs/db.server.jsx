import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { CourseList, Chapters } from "./schema";

let dbInstance = null;

export function getDb() {
  if (dbInstance) return dbInstance;

  let dbUrl = process.env.DATABASE_URL || process.env.NEXT_PUBLIC_DATABASE_URL;
  if (!dbUrl) {
    throw new Error("DATABASE_URL is not set in environment variables");
  }

  dbUrl = dbUrl.replace(/^["']|["']$/g, "");
  const sql = neon(dbUrl);
  dbInstance = drizzle(sql);
  return dbInstance;
}

// Lazy proxy so Next.js build-time page data collection never crashes when env vars are absent
export const db = new Proxy(
  {},
  {
    get(_target, prop) {
      const instance = getDb();
      const value = instance[prop];
      return typeof value === "function" ? value.bind(instance) : value;
    },
  }
);

// Insert course with fallback banner
export async function insertCourse(values) {
  if (!values.courseBanner) {
    values.courseBanner =
      "https://images.unsplash.com/photo-1529070538774-1843cb3265df?auto=format&fit=crop&w=1200&q=80";
  }

  const [course] = await getDb()
    .insert(CourseList)
    .values(values)
    .returning({
      id: CourseList.id,
      courseId: CourseList.courseId,
      name: CourseList.name,
    });
  return course;
}

// Insert chapter
export async function insertChapter(courseId, chapterData) {
  const [chapter] = await getDb()
    .insert(Chapters)
    .values({ courseId, ...chapterData })
    .returning({
      id: Chapters.id,
      courseId: Chapters.courseId,
    });
  return chapter;
}
