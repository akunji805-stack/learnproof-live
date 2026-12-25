"use client";

import React from "react";
import { DefenseSession } from "@/lib/types";
import {
  Award,
  CheckCircle2,
  Download,
  FileCode2,
  Mic,
  ShieldCheck,
} from "lucide-react";

interface ProofPassportProps {
  sessions: DefenseSession[];
  selectedId?: string | null;
  onSelect: (id: string) => void;
}

export function ProofPassport({
  sessions,
  selectedId,
  onSelect,
}: ProofPassportProps) {
  const session =
    sessions.find((s) => s.id === selectedId) ?? sessions[0] ?? null;

  if (!session) {
    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-center text-sm text-slate-400">
        Complete an oral or lab defense session to generate a Verified Proof
        Passport.
      </div>
    );
  }

  const verificationCode = `LP-${session.id.slice(-6).toUpperCase()}-${
    session.masteryScore
  }${session.authenticityScore}`;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(session, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${session.studentName.toLowerCase().replace(/\s+/g, "-")}-learnproof.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-2 lg:col-span-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Select Candidate Record
        </h3>
        {sessions.map((s) => (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={`w-full rounded-xl border p-3 text-left transition ${
              s.id === session.id
                ? "border-cyan-500/60 bg-slate-800/80"
                : "border-slate-800 bg-slate-900/60 hover:border-slate-700"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-100">
                {s.studentName}
              </span>
              <span className="font-mono text-xs text-cyan-400">
                {s.masteryScore}%
              </span>
            </div>
            <div className="mt-0.5 text-xs text-slate-400">
              {s.scenarioTitle}
            </div>
          </button>
        ))}
      </div>

      <div className="lg:col-span-8">
        <div className="relative overflow-hidden rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 shadow-2xl">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cyan-500/40 bg-cyan-500/10 text-cyan-400">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-widest text-cyan-400">
                  LearnProof Verified Skill Passport
                </div>
                <h2 className="text-2xl font-bold text-slate-50">
                  {session.studentName}
                </h2>
                <p className="text-xs text-slate-400">
                  Cohort: {session.cohort} · Verification ID:{" "}
                  <span className="font-mono text-slate-300">
                    {verificationCode}
                  </span>
                </p>
              </div>
            </div>

            <button
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export Verifiable JSON
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs text-slate-400">Oral Mastery Score</div>
              <div className="mt-1 text-3xl font-bold text-emerald-400">
                {session.masteryScore}%
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs text-slate-400">
                Authenticity Confidence
              </div>
              <div className="mt-1 text-3xl font-bold text-sky-400">
                {session.authenticityScore}%
              </div>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="text-xs text-slate-400">Defense Verdict</div>
              <div className="mt-1 flex items-center gap-1.5 text-base font-bold text-slate-100">
                <Award className="h-5 w-5 text-amber-400" />
                {session.verdict}
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-4">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                Assessed Competency: {session.scenarioTitle}
              </span>
              <div className="flex items-center gap-2 text-[11px] text-slate-400">
                {session.turns.some((t) => t.voiceUsed) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-cyan-950 px-2 py-0.5 text-cyan-300">
                    <Mic className="h-3 w-3" /> Voice Cross-Examined
                  </span>
                )}
                {session.labChecksTotal !== undefined && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-950 px-2 py-0.5 text-emerald-300">
                    <FileCode2 className="h-3 w-3" /> Lab Checks:{" "}
                    {session.labChecksPassed}/{session.labChecksTotal}
                  </span>
                )}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {Object.entries(session.conceptStates).map(([id, state]) => (
                <div
                  key={id}
                  className="flex items-start gap-2 rounded-xl border border-slate-800 bg-slate-950/70 p-2.5"
                >
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      state.status === "mastered"
                        ? "text-emerald-400"
                        : state.status === "misconception"
                        ? "text-rose-400"
                        : "text-slate-500"
                    }`}
                  />
                  <div>
                    <div className="text-xs font-semibold capitalize text-slate-200">
                      {id.replace(/-/g, " ")} —{" "}
                      <span className="text-[11px] font-normal text-slate-400">
                        {state.status}
                      </span>
                    </div>
                    {state.note && (
                      <div className="text-[11px] text-slate-400">
                        {state.note}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
