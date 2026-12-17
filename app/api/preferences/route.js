import { db } from "../../../configs/db.server";
import { UserPreferences } from "../../../configs/schema";
import { eq } from "drizzle-orm";
import { requireAuthenticatedUser } from "../../../lib/auth";
import { sanitizeString } from "../../../lib/validation";
import { apiError, apiSuccess } from "../../../lib/api-response";

const DEFAULT_PREFERENCES = {
  learningGoal: "",
  preferredLevel: "Beginner",
  dailyGoalMinutes: 30,
  currentStreak: 0,
};

export async function GET() {
  try {
    const user = await requireAuthenticatedUser();
    let rows = [];
    try {
      rows = await db
        .select()
        .from(UserPreferences)
        .where(eq(UserPreferences.userId, user.userId));
    } catch (dbErr) {
      console.warn("Preferences GET fallback:", dbErr?.message);
      return apiSuccess({ preferences: DEFAULT_PREFERENCES });
    }

    return apiSuccess({
      preferences: rows[0] || DEFAULT_PREFERENCES,
    });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Preferences GET error:", err?.message);
    return apiError("Failed to fetch preferences", 500);
  }
}

export async function PUT(req) {
  try {
    const user = await requireAuthenticatedUser();
    const body = await req.json();

    const learningGoal = sanitizeString(body.learningGoal, 500);
    const allowedLevels = new Set(["Beginner", "Intermediate", "Advanced"]);
    const preferredLevel = allowedLevels.has(body.preferredLevel)
      ? body.preferredLevel
      : "Beginner";
    const dailyGoalMinutes = Math.min(Math.max(parseInt(body.dailyGoalMinutes, 10) || 30, 10), 240);

    const existing = await db
      .select()
      .from(UserPreferences)
      .where(eq(UserPreferences.userId, user.userId));

    let saved;
    if (existing.length > 0) {
      [saved] = await db
        .update(UserPreferences)
        .set({ learningGoal, preferredLevel, dailyGoalMinutes, updatedAt: new Date() })
        .where(eq(UserPreferences.id, existing[0].id))
        .returning();
    } else {
      [saved] = await db
        .insert(UserPreferences)
        .values({
          userId: user.userId,
          learningGoal,
          preferredLevel,
          dailyGoalMinutes,
        })
        .returning();
    }

    return apiSuccess({ preferences: saved });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Preferences PUT error:", err?.message);
    return apiError("Failed to save preferences", 500);
  }
}
