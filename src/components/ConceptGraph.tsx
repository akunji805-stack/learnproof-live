"use client";

import React, { useState } from "react";
import { ConceptNode, ConceptNodeStatus, ConceptRuntimeState } from "@/lib/types";
import { AlertTriangle, CheckCircle2, CircleDashed, Radio } from "lucide-react";

interface ConceptGraphProps {
  concepts: ConceptNode[];
  conceptStates: Record<string, ConceptRuntimeState>;
}

const STATUS_STYLE: Record<
  ConceptNodeStatus,
  {
    fill: string;
    stroke: string;
    badgeBg: string;
    text: string;
    label: string;
  }
> = {
  untested: {
    fill: "#0f172a",
    stroke: "#475569",
    badgeBg: "bg-slate-800 text-slate-300 border-slate-700",
    text: "#cbd5e1",
    label: "Untested",
  },
  probing: {
    fill: "#0c2d48",
    stroke: "#38bdf8",
    badgeBg: "bg-sky-950 text-sky-300 border-sky-500/50",
    text: "#e0f2fe",
    label: "Probing Live",
  },
  mastered: {
    fill: "#052e23",
    stroke: "#10b981",
    badgeBg: "bg-emerald-950 text-emerald-300 border-emerald-500/50",
    text: "#d1fae5",
    label: "Verified Mastered",
  },
  misconception: {
    fill: "#3b0d16",
    stroke: "#f43f5e",
    badgeBg: "bg-rose-950 text-rose-300 border-rose-500/50",
    text: "#ffe4e6",
    label: "Misconception",
  },
};

export function ConceptGraph({ concepts, conceptStates }: ConceptGraphProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    concepts[0]?.id ?? null
  );

  const activeConcept =
    concepts.find((c) => c.id === selectedId) ?? concepts[0] ?? null;
  const activeState = activeConcept
    ? conceptStates[activeConcept.id] ?? { status: "untested" }
    : null;

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-slate-900/70 p-4 shadow-xl backdrop-blur">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold tracking-tight text-slate-100">
            Live Concept Dependency Graph
          </h3>
          <p className="text-xs text-slate-400">
            Updates in real time as the AI Examiner probes each prerequisite
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1 text-emerald-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> Mastered
          </span>
          <span className="inline-flex items-center gap-1 text-sky-400">
            <span className="h-2 w-2 rounded-full bg-sky-400" /> Probing
          </span>
          <span className="inline-flex items-center gap-1 text-rose-400">
            <span className="h-2 w-2 rounded-full bg-rose-400" /> Gap
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950/90 p-2">
        <svg
          viewBox="0 0 600 255"
          className="h-56 w-full select-none"
          role="img"
          aria-label="Concept Dependency Graph"
        >
          <defs>
            <marker
              id="arrow-muted"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569" />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
            </marker>
          </defs>

          {/* Prerequisite edges */}
          {concepts.map((node) =>
            node.prerequisiteIds.map((prereqId) => {
              const from = concepts.find((c) => c.id === prereqId);
              if (!from) return null;
              const fromStatus = conceptStates[from.id]?.status ?? "untested";
              const isMasteredEdge = fromStatus === "mastered";

              // Shorten line slightly so arrow stops cleanly at node border
              const dx = node.x - from.x;
              const dy = node.y - from.y;
              const len = Math.hypot(dx, dy) || 1;
              const padStart = 42;
              const padEnd = 52;
              const x1 = from.x + (dx / len) * padStart;
              const y1 = from.y + (dy / len) * (padStart * 0.55);
              const x2 = node.x - (dx / len) * padEnd;
              const y2 = node.y - (dy / len) * (padEnd * 0.55);

              return (
                <line
                  key={`${prereqId}->${node.id}`}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isMasteredEdge ? "#10b981" : "#334155"}
                  strokeWidth={isMasteredEdge ? 2.2 : 1.6}
                  strokeDasharray={isMasteredEdge ? undefined : "5 4"}
                  markerEnd={
                    isMasteredEdge ? "url(#arrow-active)" : "url(#arrow-muted)"
                  }
                />
              );
            })
          )}

          {/* Concept nodes */}
          {concepts.map((node) => {
            const status = conceptStates[node.id]?.status ?? "untested";
            const style = STATUS_STYLE[status];
            const isSelected = activeConcept?.id === node.id;

            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => setSelectedId(node.id)}
                className="cursor-pointer transition-transform duration-150 hover:scale-[1.03]"
              >
                {status === "probing" && (
                  <rect
                    x={-84}
                    y={-28}
                    width={168}
                    height={56}
                    rx={14}
                    fill="none"
                    stroke="#38bdf8"
                    strokeOpacity={0.45}
                    strokeWidth={2}
                    className="animate-pulse"
                  />
                )}
                <rect
                  x={-80}
                  y={-24}
                  width={160}
                  height={48}
                  rx={12}
                  fill={style.fill}
                  stroke={isSelected ? "#f8fafc" : style.stroke}
                  strokeWidth={isSelected ? 2.2 : 1.6}
                />
                <text
                  x={0}
                  y={-3}
                  textAnchor="middle"
                  fill={style.text}
                  fontSize="11.5"
                  fontWeight="600"
                >
                  {node.label.length > 22
                    ? `${node.label.slice(0, 20)}…`
                    : node.label}
                </text>
                <text
                  x={0}
                  y={13}
                  textAnchor="middle"
                  fill={style.stroke}
                  fontSize="9.5"
                  fontWeight="600"
                >
                  {style.label.toUpperCase()}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Selected concept diagnostic box */}
      {activeConcept && activeState && (
        <div className="mt-3 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {activeState.status === "mastered" && (
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              )}
              {activeState.status === "probing" && (
                <Radio className="h-4 w-4 animate-pulse text-sky-400" />
              )}
              {activeState.status === "misconception" && (
                <AlertTriangle className="h-4 w-4 text-rose-400" />
              )}
              {activeState.status === "untested" && (
                <CircleDashed className="h-4 w-4 text-slate-400" />
              )}
              <span className="text-xs font-semibold text-slate-100">
                {activeConcept.label}
              </span>
            </div>
            <span
              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                STATUS_STYLE[activeState.status].badgeBg
              }`}
            >
              {STATUS_STYLE[activeState.status].label}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-slate-300">
            {activeState.note || activeConcept.description}
          </p>
        </div>
      )}
    </div>
  );
}
