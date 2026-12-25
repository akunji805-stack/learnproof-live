import { NextResponse } from "next/server";
import { listSessions } from "@/lib/db";

export async function GET() {
  const sessions = listSessions();
  const total = sessions.length;
  const avgMastery =
    total > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.masteryScore, 0) / total)
      : 0;
  const avgAuthenticity =
    total > 0
      ? Math.round(
          sessions.reduce((acc, s) => acc + s.authenticityScore, 0) / total
        )
      : 0;
  const flaggedCount = sessions.filter(
    (s) => s.verdict === "Rote / AI-Copy Risk"
  ).length;
  const verifiedCount = sessions.filter(
    (s) => s.verdict === "Verified Mastery"
  ).length;

  const misconceptionMap: Record<string, number> = {};
  for (const s of sessions) {
    for (const m of s.misconceptionsDetected) {
      misconceptionMap[m] = (misconceptionMap[m] ?? 0) + 1;
    }
  }

  const topMisconceptions = Object.entries(misconceptionMap)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  return NextResponse.json({
    sessions,
    metrics: {
      total,
      avgMastery,
      avgAuthenticity,
      flaggedCount,
      verifiedCount,
      topMisconceptions,
    },
  });
}
