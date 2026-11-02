// app/create-course/actions/saveCourse.js
"use server";

import { insertCourse } from "../../../configs/db.server";
import { v4 as uuidv4 } from "uuid";
import { generateCourseLayout } from "../../../lib/groq";

function getGenerationErrorMessage(error) {
  if (error?.code === "MISSING_GROQ_API_KEY") {
    return "Course generation is not configured. Add GROQ_API_KEY to the Vercel project environment variables, then redeploy.";
  }
  if (error?.status === 401) {
    return "Groq rejected the API key. Add a valid GROQ_API_KEY to the Vercel project and redeploy.";
  }
  if (error?.status === 403) {
    return "Groq denied access to this model or API key. Check model access and usage limits in your Groq account.";
  }
  if (error?.status === 429) {
    return "Groq rate limit or usage quota reached. Wait a little and try again, or check your Groq limits.";
  }
  return "Course generation failed. Check the Groq configuration and Vercel function logs.";
}

export async function generateCourseLayoutAction(prompt) {
  try {
    return { ok: true, content: await generateCourseLayout(prompt) };
  } catch (err) {
    console.error("generateCourseLayoutAction error:", err);
    return { ok: false, error: getGenerationErrorMessage(err) };
  }
}

export async function createCourseRecord(courseLayout, userCourseInput, userInfo) {
  try {
    const id = uuidv4();

    const newCourse = await insertCourse({
      courseId: id,
      name: userCourseInput?.topic || "Untitled Course",
      category: userCourseInput?.category || "Uncategorized",
      level: userCourseInput?.Level || "Beginner",
      includeVideo: userCourseInput?.DisplayVideo || "Yes",
      Duration: userCourseInput?.Duration || "",
      noOfChapters: userCourseInput?.noOfChapters || 0,
      courseOutput: typeof courseLayout === "object" ? JSON.stringify(courseLayout) : courseLayout,
      createdBy: userInfo?.emailAddress || "unknown@system",
      userName: userInfo?.userName || "Anonymous",
      userProfileImage: userInfo?.userProfileImage || "",
      createdAt: new Date(),
    });

    return { ok: true, course: newCourse };
  } catch (err) {
    console.error("saveCourseLayout error:", err);
    return {
      ok: false,
      error: "The course was generated, but saving it to the database failed. Check DATABASE_URL and the Neon course_list table.",
    };
  }
}
