import "server-only";
import axios from "axios";

const YOUTUBE_BASE_URL = "https://www.googleapis.com/youtube/v3";

function getYouTubeApiKey() {
  const key = process.env.YOUTUBE_API_KEY || process.env.NEXT_PUBLIC_YOUTUBE_API_KEY;
  return key ? key.replace(/^["']|["']$/g, "") : null;
}

export const getVideos = async (query) => {
  try {
    const apiKey = getYouTubeApiKey();
    if (!apiKey) {
      return getFallbackVideos(query);
    }

    const params = {
      part: "snippet",
      q: query,
      maxResults: 3,
      key: apiKey,
      type: "video",
      order: "relevance",
      videoEmbeddable: "true",
    };

    const resp = await axios.get(`${YOUTUBE_BASE_URL}/search`, {
      params,
      timeout: 10_000,
    });

    if (!resp.data?.items || !Array.isArray(resp.data.items)) {
      return getFallbackVideos(query);
    }

    return resp.data.items;
  } catch (err) {
    console.warn("YouTube API fallback triggered:", err?.response?.data?.error?.message || err.message);
    return getFallbackVideos(query);
  }
};

/**
 * Fetch metadata for a specific YouTube video ID when YOUTUBE_API_KEY is available.
 * Returns null if unavailable (never fabricates metadata).
 */
export async function getVideoMetadata(videoId) {
  const apiKey = getYouTubeApiKey();
  if (!apiKey || !videoId) return null;

  try {
    const resp = await axios.get(`${YOUTUBE_BASE_URL}/videos`, {
      params: {
        part: "snippet,contentDetails,statistics",
        id: videoId,
        key: apiKey,
      },
      timeout: 10_000,
    });
    const item = resp.data?.items?.[0];
    if (!item) return null;

    return {
      videoId,
      title: item.snippet?.title || "",
      channelTitle: item.snippet?.channelTitle || "",
      publishedAt: item.snippet?.publishedAt || "",
      duration: item.contentDetails?.duration || "",
      thumbnail:
        item.snippet?.thumbnails?.high?.url ||
        item.snippet?.thumbnails?.medium?.url ||
        null,
      viewCount: item.statistics?.viewCount || null,
    };
  } catch (err) {
    console.warn("YouTube video metadata fetch failed:", err?.message);
    return null;
  }
}

const getFallbackVideos = (query = "") => {
  const lowercaseQuery = String(query).toLowerCase();

  const keywordMap = [
    {
      keywords: ["variable", "data type", "operator"],
      video: { id: { videoId: "n4XF6Dcf0oY" }, snippet: { title: "Variables and Data Types in Programming" } },
    },
    {
      keywords: ["control structure", "loop", "if statement", "conditional"],
      video: { id: { videoId: "m2uxP_S82no" }, snippet: { title: "Control Structures and Loops" } },
    },
    {
      keywords: ["function", "method", "callback"],
      video: { id: { videoId: "7L_8L3u0X9w" }, snippet: { title: "JavaScript Functions Tutorial" } },
    },
    {
      keywords: ["array", "list", "collection"],
      video: { id: { videoId: "7W4pQQ20nJg" }, snippet: { title: "Arrays and Lists Explained" } },
    },
    {
      keywords: ["python"],
      video: { id: { videoId: "rfscVS0vtbw" }, snippet: { title: "Python for Beginners" } },
    },
    {
      keywords: ["react", "nextjs", "tailwind"],
      video: { id: { videoId: "SqcY0GlETPk" }, snippet: { title: "React and Next.js Crash Course" } },
    },
    {
      keywords: ["introduction", "intro", "basics", "fundamental"],
      video: { id: { videoId: "SSE4M0gcmvE" }, snippet: { title: "Introduction to AI and Programming" } },
    },
  ];

  const match = keywordMap.find((item) =>
    item.keywords.some((keyword) => lowercaseQuery.includes(keyword))
  );

  if (match) return [match.video];

  return [
    {
      id: { videoId: "zOjov-2OZ0E" },
      snippet: { title: "Computer Science and Programming Introduction" },
    },
  ];
};
