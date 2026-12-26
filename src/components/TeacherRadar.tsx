"use client";

import React, { useEffect, useState } from "react";
import { DefenseSession, SessionVerdict, TeacherReviewStatus } from "@/lib/types";
import {
  AlertOctagon,
  Award,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Flame,
  Gavel,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";

interface TeacherRadarProps {
  sessions: DefenseSession[];
  onRefresh: () => void;
  onInspectPassport: (sessionId: string) => void;
}

type ReviewFilter = "all" | "pending" | "reviewed";

export function TeacherRadar({
  sessions,
  onRefresh,
  onInspectPassport,
}: TeacherRadarProps) {
  const [filter, setFilter] = useState<ReviewFilter>("all");
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    sessions[0]?.id ?? ""
  );
  const [drillSentFor, setDrillSentFor] = useState<Record<string, boolean>>({});

  // Teacher judge form state
  const [teacherName, setTeacherName] = useState("Prof. Anthony Vo");
  const [judgeScore, setJudgeScore] = useState<number>(80);
  const [judgeVerdict, setJudgeVerdict] =
    useState<SessionVerdict>("Verified Mastery");
  const [feedbackNote, setFeedbackNote] = useState("");
  const [isSavingReview, setIsSavingReview] = useState(false);
  const [reviewBanner, setReviewBanner] = useState<string | null>(null);

  const filteredSessions = sessions.filter((s) => {
    if (filter === "pending") return !s.teacherReview;
    if (filter === "reviewed") return Boolean(s.teacherReview);
    return true;
  });

  const selected =
    filteredSessions.find((s) => s.id === selectedSessionId) ??
    filteredSessions[0] ??
    sessions[0] ??
    null;

  useEffect(() => {
    if (!selected) return;
    setJudgeScore(selected.teacherReview?.finalScore ?? selected.masteryScore);
    setJudgeVerdict(selected.teacherReview?.finalVerdict ?? selected.verdict);
    setFeedbackNote(selected.teacherReview?.feedbackNote ?? "");
    if (selected.teacherReview?.teacherName) {
      setTeacherName(selected.teacherReview.teacherName);
    }
    setReviewBanner(null);
  }, [selected]);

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
  const avgAuth =
    total > 0
      ? Math.round(
          sessions.reduce((acc, s) => acc + s.authenticityScore, 0) / total
        )
      : 0;
  const pendingCount = sessions.filter((s) => !s.teacherReview).length;
  const verifiedCount = sessions.filter(
    (s) =>
      (s.teacherReview?.finalVerdict ?? s.verdict) === "Verified Mastery"
  ).length;

  const misconceptionFreq: Record<string, number> = {};
  for (const s of sessions) {
    for (const m of s.misconceptionsDetected) {
      misconceptionFreq[m] = (misconceptionFreq[m] ?? 0) + 1;
    }
  }
  const topMisconceptions = Object.entries(misconceptionFreq)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const submitJudgment = async (status: TeacherReviewStatus) => {
    if (!selected || isSavingReview) return;
    setIsSavingReview(true);
    setReviewBanner(null);
    const finalVerdict: SessionVerdict =
      status === "flagged" ? "Rote / AI-Copy Risk" : judgeVerdict;
    const finalScore =
      status === "flagged" ? Math.min(judgeScore, 45) : judgeScore;

    try {
      const res = await fetch("/api/sessions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: selected.id,
          status,
          teacherName,
          finalScore,
          finalVerdict,
          feedbackNote,
        }),
      });
      if (!res.ok) throw new Error("Failed to save judgment");
      setReviewBanner(
        status === "flagged"
          ? "Flagged for live re-exam & saved to Proof Passport."
          : "Official teacher verdict signed off & synced."
      );
      onRefresh();
    } catch {
      setReviewBanner("Could not save teacher review.");
    } finally {
      setIsSavingReview(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Oral Defenses Logged</span>
            <Users className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">{total}</span>
            <span className="text-xs text-emerald-400">
              {verifiedCount} verified
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Official Cohort Mastery</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">
              {avgMastery}%
            </span>
            <span className="text-xs text-slate-400">teacher-adjusted</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Authenticity Confidence</span>
            <CheckCircle2 className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">
              {avgAuth}%
            </span>
            <span className="text-xs text-slate-400">oral verified</span>
          </div>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-amber-950/20 p-4">
          <div className="flex items-center justify-between text-xs text-amber-300">
            <span>Pending Teacher Judgment</span>
            <Clock className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-amber-100">
              {pendingCount}
            </span>
            <span className="text-xs text-amber-300/80">
              awaiting sign-off
            </span>
          </div>
        </div>
      </div>

      {/* Main Split: Left Cohort Table + Misconception Heatmap, Right Teacher Judge Panel */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Misconception Heatmap */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-slate-100">
                  Class Misconception Radar
                </h3>
              </div>
              <button
                onClick={onRefresh}
                className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-800"
              >
                Refresh Live Feed
              </button>
            </div>

            {topMisconceptions.length === 0 ? (
              <p className="text-xs text-slate-400">
                No class-wide misconceptions flagged yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {topMisconceptions.map((item) => {
                  const pct = Math.min(
                    100,
                    Math.round((item.count / Math.max(1, total)) * 100)
                  );
                  return (
                    <div key={item.label} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-200">
                          {item.label}
                        </span>
                        <span className="text-amber-300">
                          {item.count} student{item.count > 1 ? "s" : ""} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-rose-500"
                          style={{ width: `${Math.max(12, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Student Submissions Table + Review Queue Filter */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Student Defense Submissions
              </h3>
              <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-950 p-1 text-[11px]">
                <button
                  onClick={() => setFilter("all")}
                  className={`rounded-lg px-2.5 py-1 font-medium ${
                    filter === "all"
                      ? "bg-cyan-500 text-slate-950 font-semibold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  All ({sessions.length})
                </button>
                <button
                  onClick={() => setFilter("pending")}
                  className={`rounded-lg px-2.5 py-1 font-medium ${
                    filter === "pending"
                      ? "bg-amber-400 text-slate-950 font-semibold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Pending ({pendingCount})
                </button>
                <button
                  onClick={() => setFilter("reviewed")}
                  className={`rounded-lg px-2.5 py-1 font-medium ${
                    filter === "reviewed"
                      ? "bg-emerald-400 text-slate-950 font-semibold"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Judged ({sessions.length - pendingCount})
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {filteredSessions.map((s) => {
                const isSelected = selected?.id === s.id;
                const effectiveVerdict =
                  s.teacherReview?.finalVerdict ?? s.verdict;
                const effectiveScore =
                  s.teacherReview?.finalScore ?? s.masteryScore;
                const badgeClass =
                  effectiveVerdict === "Verified Mastery"
                    ? "bg-emerald-950/70 text-emerald-300 border-emerald-500/40"
                    : effectiveVerdict === "Rote / AI-Copy Risk"
                    ? "bg-rose-950/70 text-rose-300 border-rose-500/40"
                    : "bg-amber-950/70 text-amber-300 border-amber-500/40";

                return (
                  <button
                    key={s.id}
                    onClick={() => setSelectedSessionId(s.id)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-cyan-500/60 bg-slate-800/80"
                        : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-slate-100">
                          {s.studentName}
                        </span>
                        <span className="text-xs text-slate-400">
                          {s.cohort}
                        </span>
                        {s.teacherReview ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-cyan-500/30 bg-cyan-950/50 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                            <ClipboardCheck className="h-3 w-3" />
                            Teacher Judged
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-950/50 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                            <Clock className="h-3 w-3" />
                            Pending Review
                          </span>
                        )}
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeClass}`}
                      >
                        {effectiveVerdict}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span>{s.scenarioTitle}</span>
                      <span className="font-mono text-slate-300">
                        {s.teacherReview ? "Official" : "AI"} {effectiveScore}% ·
                        Auth {s.authenticityScore}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel: Candidate Inspection + Teacher Judge Controls */}
        <div className="lg:col-span-5">
          {selected ? (
            <div className="sticky top-6 space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                    Teacher Judging Console
                  </span>
                  <h3 className="text-lg font-bold text-slate-100">
                    {selected.studentName}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {selected.scenarioTitle} · {selected.aiProviderUsed}
                  </p>
                </div>
                <button
                  onClick={() => onInspectPassport(selected.id)}
                  className="rounded-xl border border-cyan-500/40 bg-cyan-950/40 px-3 py-1.5 text-xs font-medium text-cyan-300 hover:bg-cyan-900/50"
                >
                  Open Proof Passport
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="text-[11px] text-slate-400">
                    AI Preliminary Score
                  </div>
                  <div className="text-xl font-bold text-emerald-400">
                    {selected.masteryScore}%
                  </div>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="text-[11px] text-slate-400">Authenticity</div>
                  <div className="text-xl font-bold text-sky-400">
                    {selected.authenticityScore}%
                  </div>
                </div>
              </div>

              {selected.misconceptionsDetected.length > 0 && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                    <AlertOctagon className="h-4 w-4" />
                    Misconceptions Caught During Defense
                  </div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-rose-200/90">
                    {selected.misconceptionsDetected.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <div className="mb-2 text-xs font-semibold text-slate-300">
                  Student Oral Defense Transcript
                </div>
                <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                  {selected.turns.map((t) => (
                    <div
                      key={t.id}
                      className={`rounded-xl border p-2.5 text-xs ${
                        t.role === "examiner"
                          ? "border-cyan-500/20 bg-cyan-950/20 text-slate-200"
                          : "border-slate-800 bg-slate-950/70 text-slate-300"
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                        <span>
                          {t.role === "examiner"
                            ? "AI Examiner"
                            : selected.studentName}
                        </span>
                        {t.voiceUsed && (
                          <span className="text-cyan-400">Voice Defended</span>
                        )}
                      </div>
                      <p className="leading-relaxed">{t.text}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Official Teacher Judging & Sign-Off Form */}
              <div className="rounded-xl border border-cyan-500/30 bg-slate-950/80 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                    <Gavel className="h-4 w-4" />
                    Official Teacher Judgment &amp; Sign-Off
                  </div>
                  {selected.teacherReview && (
                    <span className="text-[10px] text-emerald-400">
                      Signed by {selected.teacherReview.teacherName}
                    </span>
                  )}
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Examiner / Teacher Name
                    </label>
                    <input
                      value={teacherName}
                      onChange={(e) => setTeacherName(e.target.value)}
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-slate-400">
                      Official Verdict
                    </label>
                    <select
                      value={judgeVerdict}
                      onChange={(e) =>
                        setJudgeVerdict(e.target.value as SessionVerdict)
                      }
                      className="w-full rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                    >
                      <option value="Verified Mastery">Verified Mastery</option>
                      <option value="Partial Understanding">
                        Partial Understanding
                      </option>
                      <option value="Rote / AI-Copy Risk">
                        Rote / AI-Copy Risk
                      </option>
                    </select>
                  </div>
                </div>

                <div className="mt-2.5">
                  <div className="mb-1 flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">
                      Teacher Final Score (Override AI if needed)
                    </span>
                    <span className="font-mono font-bold text-cyan-300">
                      {judgeScore}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={judgeScore}
                    onChange={(e) => setJudgeScore(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </div>

                <div className="mt-2.5">
                  <label className="mb-1 block text-[11px] text-slate-400">
                    Teacher Feedback / Rubric Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={feedbackNote}
                    onChange={(e) => setFeedbackNote(e.target.value)}
                    placeholder="Add official grading notes or reason for score override..."
                    className="w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-cyan-500 focus:outline-none"
                  />
                </div>

                {reviewBanner && (
                  <div className="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-950/30 px-2.5 py-1.5 text-[11px] text-emerald-300">
                    {reviewBanner}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isSavingReview}
                    onClick={() => submitJudgment("approved")}
                    className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:brightness-110 disabled:opacity-50"
                  >
                    {isSavingReview ? "Saving..." : "Approve & Sign Off"}
                  </button>
                  <button
                    type="button"
                    disabled={isSavingReview}
                    onClick={() => submitJudgment("flagged")}
                    className="inline-flex items-center gap-1 rounded-xl border border-rose-500/40 bg-rose-950/40 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-900/50 disabled:opacity-50"
                  >
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Flag Re-Exam
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-200">
                    Recommended Micro-Remediation
                  </span>
                  <button
                    onClick={() =>
                      setDrillSentFor((prev) => ({
                        ...prev,
                        [selected.id]: true,
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    <Sparkles className="h-3 w-3" />
                    {drillSentFor[selected.id]
                      ? "Drill Dispatched ✓"
                      : "Assign 1-Click Drill"}
                  </button>
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-400">
                  {selected.remediationPlan.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
