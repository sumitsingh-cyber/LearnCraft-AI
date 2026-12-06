import { v2 as cloudinary } from "cloudinary";
import { requireAuthenticatedUser } from "../../../lib/auth";
import { checkRateLimit } from "../../../lib/rate-limit";
import { validateBase64Image } from "../../../lib/validation";
import { apiError, apiSuccess } from "../../../lib/api-response";

export const runtime = "nodejs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req) {
  try {
    const user = await requireAuthenticatedUser();
    const rate = checkRateLimit(user.userId, "upload", 15, 60_000);
    if (!rate.allowed) {
      return apiError(`Upload rate limit reached. Try again in ${rate.retryAfterSeconds}s.`, 429);
    }

    const { fileBase64 } = await req.json();
    const validation = validateBase64Image(fileBase64);
    if (!validation.ok) {
      return apiError(validation.error, 400);
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return apiError("Image upload service is not configured", 503);
    }

    const uploadResult = await cloudinary.uploader.upload(fileBase64, {
      folder: "course_banners",
      resource_type: "image",
      transformation: [{ width: 1200, height: 675, crop: "fill" }],
    });

    return apiSuccess({ url: uploadResult.secure_url });
  } catch (err) {
    if (err?.status === 401) return apiError("Authentication required", 401);
    console.error("Cloudinary upload error:", err?.message);
    return apiError("Failed to upload image", 502);
  }
}
