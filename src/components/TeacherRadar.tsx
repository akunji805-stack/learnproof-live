"use client";

import React, { useState } from "react";
import { DefenseSession } from "@/lib/types";
import {
  AlertOctagon,
  Award,
  CheckCircle2,
  Flame,
  ShieldAlert,
  Sparkles,
  Users,
} from "lucide-react";

interface TeacherRadarProps {
  sessions: DefenseSession[];
  onRefresh: () => void;
  onInspectPassport: (sessionId: string) => void;
}

export function TeacherRadar({
  sessions,
  onRefresh,
  onInspectPassport,
}: TeacherRadarProps) {
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    sessions[0]?.id ?? ""
  );
  const [drillSentFor, setDrillSentFor] = useState<Record<string, boolean>>({});

  const total = sessions.length;
  const avgMastery =
    total > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.masteryScore, 0) / total)
      : 0;
  const avgAuth =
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

  const misconceptionFreq: Record<string, number> = {};
  for (const s of sessions) {
    for (const m of s.misconceptionsDetected) {
      misconceptionFreq[m] = (misconceptionFreq[m] ?? 0) + 1;
    }
  }
  const topMisconceptions = Object.entries(misconceptionFreq)
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

  const selected =
    sessions.find((s) => s.id === selectedSessionId) ?? sessions[0] ?? null;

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
            <span>Cohort Mastery Avg</span>
            <Award className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-slate-100">
              {avgMastery}%
            </span>
            <span className="text-xs text-slate-400">causal rubric</span>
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

        <div className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-4">
          <div className="flex items-center justify-between text-xs text-rose-300">
            <span>Rote / AI-Copy Risk</span>
            <ShieldAlert className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-bold text-rose-200">
              {flaggedCount}
            </span>
            <span className="text-xs text-rose-300/80">
              require live follow-up
            </span>
          </div>
        </div>
      </div>

      {/* Main Split: Left Cohort Table + Misconception Heatmap, Right Student Diagnostic */}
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

          {/* Student Submissions Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
            <h3 className="mb-3 text-sm font-semibold text-slate-100">
              Recent Defense Sessions
            </h3>
            <div className="space-y-2">
              {sessions.map((s) => {
                const isSelected = selected?.id === s.id;
                const badgeClass =
                  s.verdict === "Verified Mastery"
                    ? "bg-emerald-950/70 text-emerald-300 border-emerald-500/40"
                    : s.verdict === "Rote / AI-Copy Risk"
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
                      <div>
                        <span className="text-sm font-semibold text-slate-100">
                          {s.studentName}
                        </span>
                        <span className="ml-2 text-xs text-slate-400">
                          {s.cohort}
                        </span>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badgeClass}`}
                      >
                        {s.verdict}
                      </span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                      <span>{s.scenarioTitle}</span>
                      <span className="font-mono text-slate-300">
                        Mastery {s.masteryScore}% · Auth {s.authenticityScore}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Detail Panel */}
        <div className="lg:col-span-5">
          {selected ? (
            <div className="sticky top-6 rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                    Candidate Inspection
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

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <div className="text-[11px] text-slate-400">Mastery</div>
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
                <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3">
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

              <div className="mt-4">
                <div className="mb-2 text-xs font-semibold text-slate-300">
                  Cross-Examination Transcript
                </div>
                <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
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
                          {t.role === "examiner" ? "AI Examiner" : selected.studentName}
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

              <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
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
