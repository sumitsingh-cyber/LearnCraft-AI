import axios from "axios";
import { YoutubeTranscript } from "youtube-transcript";
import { callGroqWithRetry, safeParseJson } from "../../../../lib/groq";
import { getVideoMetadata } from "../../../../configs/service";
import { requireAuthenticatedUser } from "../../../../lib/auth";
import { checkRateLimit } from "../../../../lib/rate-limit";
import { validateYouTubeUrl } from "../../../../lib/validation";
import { apiError, apiSuccess } from "../../../../lib/api-response";

export const maxDuration = 60;

function formatTimestamp(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function decodeHtmlEntities(str = "") {
  return String(str)
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function fetchTranscriptViaInnertube(videoId) {
  const resp = await axios.post(
    "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
    {
      videoId,
      context: {
        client: {
          clientName: "ANDROID",
          clientVersion: "19.09.37",
          androidSdkVersion: 30,
        },
      },
    },
    {
      headers: { "Content-Type": "application/json" },
      timeout: 10_000,
    }
  );

  const tracks = resp.data?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
  if (!Array.isArray(tracks) || tracks.length === 0) return [];

  const track = tracks.find((t) => t.languageCode?.startsWith("en")) || tracks[0];
  if (!track?.baseUrl) return [];

  const xmlRes = await axios.get(`${track.baseUrl}&fmt=json3`, { timeout: 10_000 }).catch(() => null);
  const events = xmlRes?.data?.events;
  if (Array.isArray(events)) {
    return events
      .filter((ev) => Array.isArray(ev.segs))
      .map((ev) => ({
        text: decodeHtmlEntities(ev.segs.map((s) => s.utf8 || "").join("")).trim(),
        offset: Number(ev.tStartMs) || 0,
      }))
      .filter((item) => item.text);
  }
  return [];
}

export async function POST(req) {
  try {
    const user = await requireAuthenticatedUser();
    const rate = checkRateLimit(user.userId, "video-intel", 12, 60_000);
    if (!rate.allowed) {
      return apiError(
        `Rate limit reached. Try again in ${rate.retryAfterSeconds}s.`,
        429
      );
    }

    const { videoUrl } = await req.json();
    const videoId = validateYouTubeUrl(videoUrl);

    if (!videoId) {
      return apiError("Please enter a valid YouTube video URL or 11-character video ID.", 400);
    }

    const metadata = await getVideoMetadata(videoId);

    // Fetch real transcript — try youtube-transcript first, then Innertube caption track fallback
    let transcriptItems = [];
    try {
      transcriptItems = await YoutubeTranscript.fetchTranscript(videoId);
    } catch {
      transcriptItems = [];
    }

    if (!Array.isArray(transcriptItems) || transcriptItems.length === 0) {
      try {
        transcriptItems = await fetchTranscriptViaInnertube(videoId);
      } catch {
        transcriptItems = [];
      }
    }

    if (!Array.isArray(transcriptItems) || transcriptItems.length === 0) {
      return apiError(
        "Captions/transcripts are unavailable for this YouTube video. Video Intelligence only analyzes videos with accessible captions to avoid fabricating content.",
        422
      );
    }

    const transcriptText = transcriptItems.map((t) => t.text).join(" ");
    const hasOffsets = transcriptItems.some((t) => typeof t.offset === "number");

    const timestampedSample = hasOffsets
      ? transcriptItems
          .filter((_, idx) => idx % Math.max(1, Math.floor(transcriptItems.length / 25)) === 0)
          .slice(0, 25)
          .map((t) => `[${formatTimestamp(t.offset / 1000)}] ${t.text}`)
          .join("\n")
      : "";

    const limitedTranscript = transcriptText.substring(0, 14000);

    const prompt = `Analyze this real YouTube video transcript${metadata?.title ? ` for "${metadata.title}"` : ""}.
Return ONLY a JSON object with:
{
  "summary": "string (concise 2-3 paragraph executive summary)",
  "topics": ["string (4-6 key topics covered)"],
  "studyNotes": "string (rich Markdown notes with headings and bullet points)",
  "timestamps": ${hasOffsets ? '[{ "time": "MM:SS", "label": "string", "insight": "string" }] (up to 6 key moments from the provided timestamped lines)' : "[]"},
  "mcqs": [{ "question": "string", "options": ["string", "string", "string", "string"], "answer": "string", "explanation": "string" }] (5 questions)
}

${timestampedSample ? `Timestamped excerpts:\n${timestampedSample}\n\n` : ""}Full Transcript:
"${limitedTranscript}"`;

    const chatCompletion = await callGroqWithRetry({
      messages: [
        {
          role: "system",
          content:
            "You are an expert educational analyst. Never invent timestamps or facts not present in the transcript. Return valid JSON only.",
        },
        { role: "user", content: prompt },
      ],
      model: process.env.GROQ_PRIMARY_MODEL || "openai/gpt-oss-120b",
      response_format: { type: "json_object" },
      temperature: 0.5,
      max_completion_tokens: 4096,
    });

    const raw = chatCompletion.choices[0]?.message?.content || "{}";
    const parsed = safeParseJson(raw, {});

    return apiSuccess({
      videoId,
      metadata,
      transcription: transcriptText,
      summary: parsed.summary || "",
      topics: Array.isArray(parsed.topics) ? parsed.topics : [],
      studyMaterial: parsed.studyNotes || "",
      timestamps: hasOffsets && Array.isArray(parsed.timestamps) ? parsed.timestamps : [],
      mcqs: Array.isArray(parsed.mcqs) ? parsed.mcqs : [],
    });
  } catch (error) {
    if (error?.status === 401) return apiError("Authentication required", 401);
    console.error("Video Intel Error:", error?.message);
    return apiError("Failed to process video intelligence", 500);
  }
}
