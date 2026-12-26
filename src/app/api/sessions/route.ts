import { NextRequest, NextResponse } from "next/server";
import { getSessionById, listSessions, upsertSession } from "@/lib/db";
import { SessionVerdict, TeacherReviewStatus } from "@/lib/types";

export async function GET() {
  const sessions = listSessions();
  const total = sessions.length;
  const avgMastery =
    total > 0
      ? Math.round(
          sessions.reduce(
            (acc, s) => acc + (s.teacherReview?.finalScore ?? s.masteryScore),
            0
          ) / total
        )
      : 0;
  const avgAuthenticity =
    total > 0
      ? Math.round(
          sessions.reduce((acc, s) => acc + s.authenticityScore, 0) / total
        )
      : 0;
  const flaggedCount = sessions.filter(
    (s) =>
      (s.teacherReview?.finalVerdict ?? s.verdict) === "Rote / AI-Copy Risk"
  ).length;
  const verifiedCount = sessions.filter(
    (s) => (s.teacherReview?.finalVerdict ?? s.verdict) === "Verified Mastery"
  ).length;
  const pendingReviewCount = sessions.filter((s) => !s.teacherReview).length;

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
      pendingReviewCount,
      topMisconceptions,
    },
  });
}

interface TeacherJudgeBody {
  sessionId: string;
  status: TeacherReviewStatus;
  teacherName?: string;
  finalScore: number;
  finalVerdict: SessionVerdict;
  feedbackNote?: string;
}

export async function PATCH(req: NextRequest) {
  try {
    const body = (await req.json()) as TeacherJudgeBody;
    if (!body.sessionId) {
      return NextResponse.json(
        { error: "sessionId is required" },
        { status: 400 }
      );
    }

    const existing = getSessionById(body.sessionId);
    if (!existing) {
      return NextResponse.json(
        { error: "Defense session not found" },
        { status: 404 }
      );
    }

    const clampedScore = Math.max(0, Math.min(100, Math.round(Number(body.finalScore))));
    const status: TeacherReviewStatus =
      body.status === "flagged"
        ? "flagged"
        : clampedScore !== existing.masteryScore ||
          body.finalVerdict !== existing.verdict
        ? "override"
        : "approved";

    const updated = upsertSession({
      ...existing,
      teacherReview: {
        status,
        teacherName: (body.teacherName || "Prof. Anthony Vo").trim(),
        finalScore: clampedScore,
        finalVerdict: body.finalVerdict,
        feedbackNote: (body.feedbackNote ?? "").trim(),
        reviewedAt: new Date().toISOString(),
      },
    });

    return NextResponse.json({ session: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to save teacher judgment" },
      { status: 500 }
    );
  }
}
