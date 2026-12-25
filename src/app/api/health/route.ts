import { NextResponse } from "next/server";

export async function GET() {
  const configuredProvider = process.env.GEMINI_API_KEY
    ? "gemini"
    : process.env.OPENAI_API_KEY
    ? "openai"
    : process.env.ANTHROPIC_API_KEY
    ? "anthropic"
    : "smart-demo-fallback";

  return NextResponse.json({
    status: "ok",
    service: "learnproof-live",
    aiMode: configuredProvider,
    timestamp: new Date().toISOString(),
  });
}
