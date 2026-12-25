"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { SCENARIOS } from "@/lib/scenarios";
import {
  AIProviderSettings,
  ConceptRuntimeState,
  DefenseSession,
  LabEvaluationResult,
  Scenario,
} from "@/lib/types";
import { ConceptGraph } from "./ConceptGraph";
import { CustomChallengeModal } from "./CustomChallengeModal";
import { ProofPassport } from "./ProofPassport";
import { SettingsModal } from "./SettingsModal";
import { TeacherRadar } from "./TeacherRadar";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Cpu,
  FileCode2,
  Mic,
  MicOff,
  Play,
  Plus,
  Radar,
  RotateCcw,
  Send,
  Settings,
  ShieldCheck,
  Sparkles,
  Terminal,
  Volume2,
  VolumeX,
  XCircle,
} from "lucide-react";

type ActiveTab = "oral-academic" | "devops-lab" | "radar" | "passport";

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function buildInitialConceptStates(
  scenario: Scenario
): Record<string, ConceptRuntimeState> {
  const states: Record<string, ConceptRuntimeState> = {};
  for (const c of scenario.concepts) {
    states[c.id] = { status: "untested" };
  }
  return states;
}

export function LearnProofApp({
  initialSessions,
}: {
  initialSessions: DefenseSession[];
}) {
  const [activeTab, setActiveTab] = useState<ActiveTab>("oral-academic");
  const [sessions, setSessions] = useState<DefenseSession[]>(initialSessions);
  const [selectedPassportId, setSelectedPassportId] = useState<string | null>(
    initialSessions[0]?.id ?? null
  );

  const [customScenarios, setCustomScenarios] = useState<Scenario[]>([]);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const allScenarios = [...SCENARIOS, ...customScenarios];

  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    SCENARIOS[0].id
  );
  const scenario =
    allScenarios.find((s) => s.id === selectedScenarioId) ?? SCENARIOS[0];

  const [studentName, setStudentName] = useState("Tariqul Islam");
  const [cohort, setCohort] = useState("Agora-HCM-2026");
  const [activeSession, setActiveSession] = useState<DefenseSession | null>(
    null
  );
  const [inputText, setInputText] = useState("");
  const [codeText, setCodeText] = useState(
    scenario.labConfig?.brokenCode ?? ""
  );
  const [labEvaluation, setLabEvaluation] =
    useState<LabEvaluationResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingLab, setIsCheckingLab] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Voice capabilities
  const [isListening, setIsListening] = useState(false);
  const [voiceUsedThisTurn, setVoiceUsedThisTurn] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  // AI settings modal
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aiSettings, setAiSettings] = useState<AIProviderSettings>({
    provider: "auto",
  });

  const refreshSessions = useCallback(async () => {
    try {
      const res = await fetch("/api/sessions");
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.sessions)) {
        setSessions(data.sessions);
      }
    } catch {
      // Ignore network hiccup
    }
  }, []);

  const switchScenario = useCallback(
    (nextId: string, overrideList?: Scenario[]) => {
      const pool = overrideList ?? [...SCENARIOS, ...customScenarios];
      const next = pool.find((s) => s.id === nextId);
      if (!next) return;
      setSelectedScenarioId(next.id);
      setActiveSession(null);
      setInputText("");
      setErrorMsg(null);
      setVoiceUsedThisTurn(false);
      setCodeText(next.labConfig?.brokenCode ?? "");
      setLabEvaluation(null);
    },
    [customScenarios]
  );

  const handleTabChange = (tab: ActiveTab) => {
    setActiveTab(tab);
    if (tab === "oral-academic") {
      const firstOral = SCENARIOS.find((s) => s.track === "oral-academic");
      if (firstOral && scenario.track !== "oral-academic") {
        switchScenario(firstOral.id);
      }
    } else if (tab === "devops-lab") {
      const firstLab = SCENARIOS.find((s) => s.track === "devops-lab");
      if (firstLab && scenario.track !== "devops-lab") {
        switchScenario(firstLab.id);
      }
    } else if (tab === "radar" || tab === "passport") {
      refreshSessions();
    }
  };

  const speakText = useCallback(
    (text: string) => {
      if (!ttsEnabled || typeof window === "undefined") return;
      if (!("speechSynthesis" in window)) return;
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.03;
      window.speechSynthesis.speak(utter);
    },
    [ttsEnabled]
  );

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  const toggleVoiceInput = () => {
    if (typeof window === "undefined") return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setErrorMsg(
        "Browser voice recognition requires Chrome/Edge. You can type your defense directly below."
      );
      return;
    }

    setErrorMsg(null);
    const recognition = new SpeechRec();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript + " ";
      }
      setInputText(transcript.trim());
      setVoiceUsedThisTurn(true);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const handleRunLabChecks = async () => {
    if (scenario.track !== "devops-lab") return;
    setIsCheckingLab(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/lab-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioId: scenario.id,
          submittedCode: codeText,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Check failed");
      setLabEvaluation(data);
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : "Failed to verify lab code");
    } finally {
      setIsCheckingLab(false);
    }
  };

  const handleSubmitTurn = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!inputText.trim() || isSubmitting) return;
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/defense", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSession?.id,
          scenarioId: scenario.id,
          customScenario: scenario.id.startsWith("custom-")
            ? scenario
            : undefined,
          studentName,
          cohort,
          studentMessage: inputText,
          voiceUsed: voiceUsedThisTurn,
          submittedCode:
            scenario.track === "devops-lab" ? codeText : undefined,
          settings: aiSettings,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Defense evaluation failed");

      const updatedSession = data.session as DefenseSession;
      setActiveSession(updatedSession);
      if (data.labEvaluation) {
        setLabEvaluation(data.labEvaluation);
      }
      setInputText("");
      setVoiceUsedThisTurn(false);
      setSelectedPassportId(updatedSession.id);
      refreshSessions();

      const lastTurn =
        updatedSession.turns[updatedSession.turns.length - 1];
      if (lastTurn?.role === "examiner") {
        speakText(lastTurn.text);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to evaluate response"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentConcepts =
    activeSession?.conceptStates ?? buildInitialConceptStates(scenario);
  const currentMastery = activeSession?.masteryScore ?? 0;
  const currentAuth = activeSession?.authenticityScore ?? 0;

  const trackScenarios = allScenarios.filter((s) =>
    activeTab === "devops-lab"
      ? s.track === "devops-lab"
      : s.track === "oral-academic"
  );

  return (
    <div className="min-h-screen pb-14">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 text-cyan-300 shadow-lg shadow-cyan-500/10">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-base font-bold tracking-tight text-slate-50">
                  LearnProof Live
                </span>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-950/60 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  Oral + DevOps Defense
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Verify causal mastery—not AI copy-paste
              </p>
            </div>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
            <button
              onClick={() => handleTabChange("oral-academic")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "oral-academic"
                  ? "bg-cyan-500 text-slate-950 font-semibold"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Mic className="h-3.5 w-3.5" />
              Oral Defense Arena
            </button>
            <button
              onClick={() => handleTabChange("devops-lab")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "devops-lab"
                  ? "bg-cyan-500 text-slate-950 font-semibold"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              DevOps & Code Labs
            </button>
            <button
              onClick={() => handleTabChange("radar")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "radar"
                  ? "bg-cyan-500 text-slate-950 font-semibold"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Radar className="h-3.5 w-3.5" />
              Teacher Radar
            </button>
            <button
              onClick={() => handleTabChange("passport")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                activeTab === "passport"
                  ? "bg-cyan-500 text-slate-950 font-semibold"
                  : "text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Award className="h-3.5 w-3.5" />
              Proof Passport
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setTtsEnabled((v) => !v)}
              title="Toggle AI Examiner voice readout"
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                ttsEnabled
                  ? "border-cyan-500/50 bg-cyan-950/60 text-cyan-300"
                  : "border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              {ttsEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Examiner Audio</span>
            </button>
            <button
              onClick={() => setSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
            >
              <Settings className="h-3.5 w-3.5 text-cyan-400" />
              <span>AI Engine</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-7xl px-4 sm:px-6">
        {activeTab === "radar" && (
          <TeacherRadar
            sessions={sessions}
            onRefresh={refreshSessions}
            onInspectPassport={(id) => {
              setSelectedPassportId(id);
              setActiveTab("passport");
            }}
          />
        )}

        {activeTab === "passport" && (
          <ProofPassport
            sessions={sessions}
            selectedId={selectedPassportId}
            onSelect={setSelectedPassportId}
          />
        )}

        {(activeTab === "oral-academic" || activeTab === "devops-lab") && (
          <div className="space-y-6">
            {/* Scenario Selector & Candidate Strip */}
            <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-2">
                {trackScenarios.map((sc) => {
                  const active = sc.id === scenario.id;
                  return (
                    <button
                      key={sc.id}
                      onClick={() => switchScenario(sc.id)}
                      className={`rounded-xl border px-3.5 py-2 text-left transition ${
                        active
                          ? "border-cyan-500/60 bg-cyan-950/50 text-cyan-100"
                          : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700"
                      }`}
                    >
                      <div className="text-[10px] font-semibold uppercase tracking-wider text-cyan-400">
                        {sc.subject} · {sc.difficulty}
                      </div>
                      <div className="text-xs font-semibold">{sc.title}</div>
                    </button>
                  );
                })}
                {activeTab === "oral-academic" && (
                  <button
                    type="button"
                    onClick={() => setCustomModalOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-cyan-500/50 bg-cyan-950/20 px-3.5 py-2.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-950/40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Custom Challenge
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="Candidate name"
                  className="w-40 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
                <input
                  value={cohort}
                  onChange={(e) => setCohort(e.target.value)}
                  placeholder="Cohort"
                  className="w-36 rounded-xl border border-slate-700 bg-slate-950 px-3 py-1.5 text-xs text-slate-100 focus:border-cyan-500 focus:outline-none"
                />
                <button
                  onClick={() => switchScenario(scenario.id)}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                  title="Reset session"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {/* Main 2-Column Workspace */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Challenge + Code Lab (if devops) + Live Oral Cross-Examination */}
              <div className="space-y-5 lg:col-span-7">
                {/* Challenge Brief */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-950/50 px-2.5 py-0.5 text-[11px] font-semibold text-cyan-300">
                      <Cpu className="h-3.5 w-3.5" />
                      {scenario.subject} Defense Challenge
                    </span>
                    <span className="text-xs text-slate-400">
                      ~{scenario.estimatedMinutes} min live defense
                    </span>
                  </div>
                  <h1 className="mt-2 text-lg font-bold text-slate-50">
                    {scenario.title}
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {scenario.prompt}
                  </p>
                </div>

                {/* DevOps / Code Lab Editor */}
                {scenario.track === "devops-lab" && scenario.labConfig && (
                  <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FileCode2 className="h-4 w-4 text-emerald-400" />
                        <span className="font-mono text-xs font-semibold text-slate-200">
                          {scenario.labConfig.filename}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setCodeText(scenario.labConfig?.referenceFix ?? "");
                            setLabEvaluation(null);
                          }}
                          className="rounded-lg border border-slate-700 px-2.5 py-1 text-[11px] text-slate-300 hover:bg-slate-800"
                        >
                          Load Sample Fix
                        </button>
                        <button
                          type="button"
                          onClick={handleRunLabChecks}
                          disabled={isCheckingLab}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50"
                        >
                          <Play className="h-3 w-3" />
                          {isCheckingLab ? "Checking..." : "Run Lab Verification"}
                        </button>
                      </div>
                    </div>

                    <textarea
                      value={codeText}
                      onChange={(e) => setCodeText(e.target.value)}
                      rows={11}
                      spellCheck={false}
                      className="w-full rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-emerald-100 focus:border-cyan-500 focus:outline-none"
                    />

                    {labEvaluation && (
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {labEvaluation.results.map((r) => (
                          <div
                            key={r.id}
                            className={`flex items-start gap-2 rounded-xl border p-2.5 text-xs ${
                              r.passed
                                ? "border-emerald-500/30 bg-emerald-950/20 text-emerald-200"
                                : "border-rose-500/30 bg-rose-950/20 text-rose-200"
                            }`}
                          >
                            {r.passed ? (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                            ) : (
                              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                            )}
                            <div>
                              <div className="font-semibold">{r.label}</div>
                              <div className="text-[11px] opacity-80">
                                {r.description}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Oral Cross-Examination Arena */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-slate-100">
                        Live AI Cross-Examination
                      </h2>
                      <p className="text-xs text-slate-400">
                        {scenario.starterPromptHint}
                      </p>
                    </div>
                    {!activeSession && (
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInputText(scenario.goodAnswerSample)}
                          className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-900/40"
                        >
                          Try Strong Causal Defense
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setInputText(scenario.shallowAnswerSample)
                          }
                          className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-900/40"
                        >
                          Try Shallow Copy
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Conversation Transcript */}
                  <div className="mb-4 max-h-80 space-y-3 overflow-y-auto pr-1">
                    {!activeSession ? (
                      <div className="rounded-xl border border-dashed border-slate-700 bg-slate-950/50 p-4 text-xs text-slate-400">
                        Submit your explanation (or click{" "}
                        <strong className="text-slate-200">Mic</strong> to
                        defend by voice). The AI Examiner will immediately probe
                        your causal reasoning and update the Concept Dependency
                        Graph on the right.
                      </div>
                    ) : (
                      activeSession.turns.map((turn) => (
                        <div
                          key={turn.id}
                          className={`rounded-2xl border p-3.5 text-sm ${
                            turn.role === "examiner"
                              ? "border-cyan-500/30 bg-cyan-950/25 text-slate-100"
                              : "ml-6 border-slate-800 bg-slate-950/80 text-slate-200"
                          }`}
                        >
                          <div className="mb-1 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            <span
                              className={
                                turn.role === "examiner"
                                  ? "text-cyan-400"
                                  : "text-emerald-400"
                              }
                            >
                              {turn.role === "examiner"
                                ? `AI Examiner · ${activeSession.aiProviderUsed}`
                                : studentName}
                            </span>
                            <div className="flex items-center gap-2">
                              {turn.voiceUsed && (
                                <span className="rounded bg-cyan-950 px-1.5 py-0.5 text-[10px] text-cyan-300">
                                  Voice
                                </span>
                              )}
                              {turn.signal && turn.role === "student" && (
                                <span
                                  className={`rounded px-1.5 py-0.5 text-[10px] ${
                                    turn.signal === "causal"
                                      ? "bg-emerald-950 text-emerald-300"
                                      : turn.signal === "misconception"
                                      ? "bg-rose-950 text-rose-300"
                                      : "bg-amber-950 text-amber-300"
                                  }`}
                                >
                                  {turn.signal}
                                </span>
                              )}
                            </div>
                          </div>
                          <p className="leading-relaxed">{turn.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  {errorMsg && (
                    <div className="mb-3 rounded-xl border border-rose-500/40 bg-rose-950/30 px-3 py-2 text-xs text-rose-200">
                      {errorMsg}
                    </div>
                  )}

                  {/* Input Form */}
                  <form onSubmit={handleSubmitTurn} className="space-y-3">
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      rows={3}
                      placeholder={
                        activeSession
                          ? "Answer the AI Examiner's follow-up cross-question..."
                          : "Explain your reasoning step-by-step (or press Start Voice Defense)..."
                      }
                      className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-cyan-500 focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={toggleVoiceInput}
                        className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                          isListening
                            ? "animate-pulse border-rose-500 bg-rose-500/20 text-rose-200"
                            : "border-slate-700 bg-slate-950 text-slate-200 hover:border-cyan-500/50"
                        }`}
                      >
                        {isListening ? (
                          <>
                            <MicOff className="h-4 w-4 text-rose-400" />
                            Stop Voice Capture
                          </>
                        ) : (
                          <>
                            <Mic className="h-4 w-4 text-cyan-400" />
                            Start Voice Defense
                          </>
                        )}
                      </button>

                      <button
                        type="submit"
                        disabled={isSubmitting || !inputText.trim()}
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 shadow-lg shadow-cyan-500/20 hover:brightness-110 disabled:opacity-50"
                      >
                        <Send className="h-3.5 w-3.5" />
                        {isSubmitting
                          ? "Cross-Examining..."
                          : activeSession
                          ? "Submit Defense Turn"
                          : "Begin Live Defense"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Column: Live Concept Dependency Graph + Proof Telemetry */}
              <div className="space-y-5 lg:col-span-5">
                <ConceptGraph
                  concepts={scenario.concepts}
                  conceptStates={currentConcepts}
                />

                {/* Live Mastery & Authenticity Scorecard */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-slate-100">
                      Real-Time Verification Telemetry
                    </h3>
                    {activeSession && (
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          activeSession.verdict === "Verified Mastery"
                            ? "border-emerald-500/40 bg-emerald-950/60 text-emerald-300"
                            : activeSession.verdict === "Rote / AI-Copy Risk"
                            ? "border-rose-500/40 bg-rose-950/60 text-rose-300"
                            : "border-amber-500/40 bg-amber-950/60 text-amber-300"
                        }`}
                      >
                        {activeSession.verdict}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-slate-400">
                          Causal Concept Mastery
                        </span>
                        <span className="font-mono font-semibold text-emerald-400">
                          {currentMastery}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                          style={{ width: `${currentMastery}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-1 flex justify-between text-xs">
                        <span className="text-slate-400">
                          Defense Authenticity Confidence
                        </span>
                        <span className="font-mono font-semibold text-sky-400">
                          {currentAuth}%
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-sky-400 transition-all duration-500"
                          style={{ width: `${currentAuth}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {activeSession &&
                    activeSession.misconceptionsDetected.length > 0 && (
                      <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-300">
                          <AlertTriangle className="h-4 w-4" />
                          Misconceptions Detected
                        </div>
                        <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-rose-200/90">
                          {activeSession.misconceptionsDetected.map((m) => (
                            <li key={m}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {activeSession && activeSession.remediationPlan.length > 0 && (
                    <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        Targeted Next Action
                      </div>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-300">
                        {activeSession.remediationPlan.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeSession?.completed && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setSelectedPassportId(activeSession.id);
                          setActiveTab("passport");
                        }}
                        className="flex-1 rounded-xl bg-emerald-500 px-3 py-2 text-xs font-bold text-slate-950 hover:bg-emerald-400"
                      >
                        View Verified Proof Passport →
                      </button>
                      <button
                        onClick={() => setActiveTab("radar")}
                        className="rounded-xl border border-slate-700 px-3 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                      >
                        Teacher Radar
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={aiSettings}
        onSave={setAiSettings}
      />

      <CustomChallengeModal
        open={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onCreate={(created) => {
          const nextCustom = [...customScenarios, created];
          setCustomScenarios(nextCustom);
          setActiveTab("oral-academic");
          switchScenario(created.id, [...SCENARIOS, ...nextCustom]);
        }}
      />
    </div>
  );
}
