import { NextResponse } from "next/server";
import { callGroqWithRetry } from "../../../lib/groq";
import { checkRateLimit } from "../../../lib/rate-limit";

const PRIMARY_MODEL = process.env.GROQ_PRIMARY_MODEL || "openai/gpt-oss-120b";

export async function POST(req) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rate = checkRateLimit(ip, "voice-assistant", 25, 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Rate limit reached. Try again in ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const { messages, context } = await req.json();

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    const systemPrompt = [
      "You are LearnCraft Voice Assistant, a helpful, concise, and friendly AI tutor inside the LearnCraft AI Course Generator app.",
      "Help users understand course topics, answer study questions, summarize concepts, and guide them on using the app (creating courses, downloading PDF notes, or using Video Intelligence).",
      "Keep responses clear, conversational, and well-structured without excessive markdown symbols so they also sound natural when read aloud by a voice assistant.",
      context ? `Current user context: ${String(context).slice(0, 200)}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const recentMessages = messages.slice(-12).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || "").slice(0, 1500),
    }));

    const completion = await callGroqWithRetry({
      messages: [{ role: "system", content: systemPrompt }, ...recentMessages],
      model: PRIMARY_MODEL,
      temperature: 0.7,
      max_completion_tokens: 512,
    });

    const reply =
      completion.choices[0]?.message?.content?.trim() ||
      "I'm sorry, I couldn't generate a response. Please try again.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Assistant API Error:", error?.message);
    return NextResponse.json(
      { error: "Failed to get assistant response" },
      { status: 500 }
    );
  }
}
