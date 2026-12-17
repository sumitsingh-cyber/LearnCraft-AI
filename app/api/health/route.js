import { sql } from "drizzle-orm";
import { getDb } from "../../../configs/db.server";
import { apiSuccess } from "../../../lib/api-response";

export async function GET() {
  const envStatus = {
    DATABASE_URL: Boolean(process.env.DATABASE_URL || process.env.NEXT_PUBLIC_DATABASE_URL),
    CLERK_SECRET_KEY: Boolean(process.env.CLERK_SECRET_KEY),
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY),
    GROQ_API_KEY: Boolean(process.env.GROQ_API_KEY),
    YOUTUBE_API_KEY: Boolean(process.env.YOUTUBE_API_KEY || process.env.NEXT_PUBLIC_YOUTUBE_API_KEY),
    CLOUDINARY: Boolean(
      process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    ),
  };

  let dbOk = false;
  let dbError = null;
  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    dbOk = true;
  } catch (err) {
    dbError = err?.message || "Database connection failed";
  }

  return apiSuccess(
    {
      status: dbOk && envStatus.CLERK_SECRET_KEY && envStatus.GROQ_API_KEY ? "ok" : "degraded",
      database: dbOk ? "connected" : "error",
      dbError,
      env: envStatus,
    },
    dbOk ? 200 : 503
  );
}
