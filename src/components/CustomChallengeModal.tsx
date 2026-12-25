"use client";

import React, { useState } from "react";
import { buildCustomScenario } from "@/lib/custom-scenario";
import { Scenario } from "@/lib/types";
import { PlusCircle, Sparkles, X } from "lucide-react";

interface CustomChallengeModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (scenario: Scenario) => void;
}

const QUICK_TEMPLATES = [
  {
    label: "System Design: Rate Limiter",
    subject: "Distributed Systems",
    title: "Token Bucket vs. Fixed Window Rate Limiter",
    conceptsInput:
      "Boundary Burst Problem, Token Bucket, Atomic Redis Script, Graceful 429 Retry",
    prompt:
      "Your public API uses a 1-minute Fixed Window counter in Redis, but traffic spikes 2x at 00:59 and 01:01 crash the database. Explain why Fixed Window allows boundary bursts and design a safer Token Bucket / Sliding Window alternative.",
  },
  {
    label: "Physics: Friction & Net Force",
    subject: "Physics",
    title: "Why Heavy Objects Don't Fall Faster (With & Without Air Drag)",
    conceptsInput:
      "Gravitational Force, Inertial Mass, Air Resistance, Terminal Velocity",
    prompt:
      "A 10kg iron sphere and a 1kg wooden sphere of the same radius are dropped from a 100m tower. Explain why they accelerate identically in vacuum yet reach different speeds in air.",
  },
  {
    label: "React: Stale Closures",
    subject: "Web Engineering",
    title: "Fix Stale State Inside setInterval Hook",
    conceptsInput:
      "JavaScript Closure, Functional State Update, Effect Dependency Array, Cleanup Function",
    prompt:
      "A countdown timer in React stays stuck at 59 inside `setInterval(() => setCount(count - 1), 1000)` when `useEffect` has an empty `[]` dependency array. Explain why the closure captures a stale value and how to fix it cleanly.",
  },
];

export function CustomChallengeModal({
  open,
  onClose,
  onCreate,
}: CustomChallengeModalProps) {
  const [subject, setSubject] = useState("Distributed Systems");
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [conceptsInput, setConceptsInput] = useState("");
  const [codeContext, setCodeContext] = useState("");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    const scenario = buildCustomScenario({
      title,
      subject,
      prompt,
      conceptsInput,
      codeContext,
    });
    onCreate(scenario);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-100">
              Create Custom Oral Defense Challenge
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-1.5 text-xs text-slate-400">
          Paste any assignment question, textbook problem, or code snippet to
          instantly build a live Concept Dependency Graph &amp; Socratic Defense.
        </p>

        {/* Quick-fill templates */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_TEMPLATES.map((tpl) => (
            <button
              key={tpl.label}
              type="button"
              onClick={() => {
                setSubject(tpl.subject);
                setTitle(tpl.title);
                setPrompt(tpl.prompt);
                setConceptsInput(tpl.conceptsInput);
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/30 bg-cyan-950/30 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-900/40"
            >
              <Sparkles className="h-3 w-3" />
              {tpl.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Subject / Domain
              </label>
              <input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Biology, Cloud, Math"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Challenge Title
              </label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Why CAP Theorem Forces Trade-offs"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Problem Statement / Prompt *
            </label>
            <textarea
              required
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Enter the exact question or problem the student must defend orally..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Key Concepts to Probe (comma-separated, optional — up to 4)
            </label>
            <input
              value={conceptsInput}
              onChange={(e) => setConceptsInput(e.target.value)}
              placeholder="e.g. Consistency, Partition Tolerance, Quorum Read, Split Brain"
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Optional Code / Config Snippet to Defend
            </label>
            <textarea
              rows={3}
              value={codeContext}
              onChange={(e) => setCodeContext(e.target.value)}
              placeholder="Paste optional code, SQL, or Dockerfile excerpt..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 font-mono text-xs text-emerald-200 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-4 py-1.5 text-xs font-bold text-slate-950 hover:brightness-110"
            >
              Launch Live Defense →
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
