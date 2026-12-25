import {
  AIProviderSettings,
  ConceptNodeStatus,
  ConceptRuntimeState,
  DefenseTurn,
  LabEvaluationResult,
  Scenario,
  SessionVerdict,
} from "../types";

export interface EngineEvaluationInput {
  scenario: Scenario;
  turns: DefenseTurn[];
  currentConcepts: Record<string, ConceptRuntimeState>;
  labEvaluation?: LabEvaluationResult;
  settings?: AIProviderSettings;
}

export interface EngineEvaluationOutput {
  examinerReply: string;
  updatedConcepts: Record<string, ConceptRuntimeState>;
  masteryScore: number;
  authenticityScore: number;
  verdict: SessionVerdict;
  misconceptionsDetected: string[];
  remediationPlan: string[];
  latestStudentSignal: "causal" | "shallow" | "misconception";
  completed: boolean;
  providerUsed: string;
}

function buildInitialConcepts(
  scenario: Scenario
): Record<string, ConceptRuntimeState> {
  const map: Record<string, ConceptRuntimeState> = {};
  for (const c of scenario.concepts) {
    map[c.id] = { status: "untested" };
  }
  return map;
}

function computeVerdict(
  mastery: number,
  authenticity: number
): SessionVerdict {
  if (mastery >= 75 && authenticity >= 70) return "Verified Mastery";
  if (authenticity < 55 || mastery < 45) return "Rote / AI-Copy Risk";
  return "Partial Understanding";
}

function runSmartSocraticFallback(
  input: EngineEvaluationInput
): EngineEvaluationOutput {
  const { scenario, turns, labEvaluation } = input;
  const studentTurns = turns.filter((t) => t.role === "student");
  const allStudentText = studentTurns.map((t) => t.text.toLowerCase()).join(" \n ");
  const latestText = (studentTurns[studentTurns.length - 1]?.text ?? "").toLowerCase();

  const updatedConcepts: Record<string, ConceptRuntimeState> = {
    ...buildInitialConcepts(scenario),
    ...input.currentConcepts,
  };

  const misconceptionsDetected: string[] = [];
  const remediationPlan: string[] = [];
  let triggeredRuleProbe: string | null = null;
  let latestStudentSignal: "causal" | "shallow" | "misconception" = "shallow";

  // 1. Check misconception rules
  for (const rule of scenario.misconceptionRules) {
    const matched = rule.triggers.some((kw) => allStudentText.includes(kw));
    if (matched) {
      misconceptionsDetected.push(rule.label);
      remediationPlan.push(rule.remediationTip);
      updatedConcepts[rule.conceptId] = {
        status: "misconception",
        note: rule.label,
      };
      if (rule.triggers.some((kw) => latestText.includes(kw))) {
        triggeredRuleProbe = rule.probeQuestion;
        latestStudentSignal = "misconception";
      }
    }
  }

  // 2. Evaluate causal mastery per concept
  let masteredCount = 0;
  const unmasteredConcepts: string[] = [];

  for (const signal of scenario.causalSignals) {
    if (updatedConcepts[signal.conceptId]?.status === "misconception") {
      unmasteredConcepts.push(signal.conceptId);
      continue;
    }
    const hits = signal.keywords.filter((kw) => allStudentText.includes(kw));
    if (hits.length >= 1) {
      updatedConcepts[signal.conceptId] = {
        status: "mastered",
        note: signal.masteredNote,
      };
      masteredCount++;
      if (signal.keywords.some((kw) => latestText.includes(kw))) {
        latestStudentSignal =
          latestStudentSignal === "misconception" ? "misconception" : "causal";
      }
    } else {
      updatedConcepts[signal.conceptId] = {
        status: studentTurns.length >= 2 ? "probing" : "untested",
        note: "Not yet defended with causal mechanism.",
      };
      unmasteredConcepts.push(signal.conceptId);
    }
  }

  // 3. Authenticity & depth heuristic (causal connectives + specificity)
  const causalMarkers = [
    "because",
    "therefore",
    "causes",
    "outweigh",
    "prevent",
    "atomic",
    "cache",
    "layer",
    "elastic",
    "subproblem",
    "stack",
    "since",
    "so that",
    "which means",
  ];
  const causalHits = causalMarkers.filter((m) => allStudentText.includes(m)).length;
  const wordCount = allStudentText.trim().split(/\s+/).filter(Boolean).length;

  let conceptRatio =
    scenario.concepts.length > 0 ? masteredCount / scenario.concepts.length : 0;

  // Factor in DevOps automated lab verification if applicable
  let labBonus = 0;
  if (labEvaluation && labEvaluation.totalCount > 0) {
    const labRatio = labEvaluation.passedCount / labEvaluation.totalCount;
    labBonus = Math.round(labRatio * 25);
    conceptRatio = conceptRatio * 0.75 + labRatio * 0.25;
  }

  const penalty = misconceptionsDetected.length * 14;
  const rawMastery = Math.round(conceptRatio * 88 + Math.min(12, causalHits * 3) - penalty);
  const masteryScore = Math.max(18, Math.min(98, rawMastery + (labBonus > 0 ? 4 : 0)));

  const depthScore = Math.min(40, Math.round(wordCount * 0.7)) + Math.min(40, causalHits * 9);
  const authenticityScore = Math.max(
    25,
    Math.min(
      98,
      Math.round(depthScore + masteredCount * 8 - misconceptionsDetected.length * 12 + (labEvaluation?.allPassed ? 10 : 0))
    )
  );

  // 4. Decide next Socratic Examiner response
  const turnIndex = studentTurns.length;
  let examinerReply = "";
  let completed = false;

  if (triggeredRuleProbe) {
    examinerReply = triggeredRuleProbe;
  } else if (
    labEvaluation &&
    !labEvaluation.allPassed &&
    turnIndex === 1
  ) {
    const failed = labEvaluation.results.filter((r) => !r.passed).map((r) => r.label);
    examinerReply = `Automated Lab Checks currently show ${labEvaluation.passedCount}/${labEvaluation.totalCount} passing (still failing: ${failed.join(", ")}). Before we wrap up, explain why those remaining issues hurt production systems—or patch them in the editor and re-verify.`;
  } else if (unmasteredConcepts.length > 0 && turnIndex < 3 && scenario.followUpQuestions.length > 0) {
    const nextConceptId = unmasteredConcepts[0];
    const matchingQuestion =
      scenario.followUpQuestions.find((q) => q.conceptId === nextConceptId) ??
      scenario.followUpQuestions[(turnIndex - 1) % scenario.followUpQuestions.length];
    const ack =
      latestStudentSignal === "causal"
        ? "Good reasoning so far—you defended part of the causal chain."
        : "Your initial statement is quite high-level—let's test the deeper mechanism.";
    examinerReply = `${ack} ${matchingQuestion.question}`;
    updatedConcepts[nextConceptId] = {
      status: "probing",
      note: "Currently under live oral cross-examination.",
    };
  } else {
    completed = turnIndex >= 2 && (masteryScore >= 75 || turnIndex >= 3);
    if (completed) {
      examinerReply =
        masteryScore >= 75
          ? `Oral Defense Complete — Verified Mastery (${masteryScore}%). You connected the causal mechanisms under follow-up questioning cleanly. Your Proof-of-Learning Scorecard is ready.`
          : `Oral Defense Complete — ${computeVerdict(masteryScore, authenticityScore)} (${masteryScore}%). Review the highlighted concept gaps on your graph and run the targeted remediation drills.`;
    } else if (scenario.followUpQuestions.length > 0) {
      const q = scenario.followUpQuestions[turnIndex % scenario.followUpQuestions.length];
      examinerReply = `One final stress-test question: ${q.question}`;
    } else {
      examinerReply = "One final stress-test: what assumption in your explanation breaks under an extreme edge case?";
    }
  }

  for (const c of scenario.concepts) {
    if (updatedConcepts[c.id]?.status !== "mastered") {
      remediationPlan.push(`Strengthen "${c.label}": ${c.description}`);
    }
  }
  if (remediationPlan.length === 0) {
    remediationPlan.push("All core concepts defended with strong causal reasoning.");
  }

  return {
    examinerReply,
    updatedConcepts,
    masteryScore,
    authenticityScore,
    verdict: computeVerdict(masteryScore, authenticityScore),
    misconceptionsDetected: Array.from(new Set(misconceptionsDetected)),
    remediationPlan: Array.from(new Set(remediationPlan)).slice(0, 3),
    latestStudentSignal,
    completed,
    providerUsed: "Smart Socratic Demo Engine",
  };
}

function buildSystemPrompt(
  scenario: Scenario,
  labEvaluation?: LabEvaluationResult
): string {
  const conceptsList = scenario.concepts
    .map((c) => `- id: "${c.id}", label: "${c.label}", description: "${c.description}"`)
    .join("\n");

  const labSummary = labEvaluation
    ? `\nAutomated Code/DevOps Lab Results: ${labEvaluation.passedCount}/${labEvaluation.totalCount} checks passed.\n${labEvaluation.results
        .map((r) => `  - ${r.label}: ${r.passed ? "PASS" : "FAIL"}`)
        .join("\n")}`
    : "";

  return `You are LearnProof Live's AI Oral Examiner. Your job is NOT to hand out answers, and NOT to praise vague textbook summaries. You cross-examine the student's reasoning to detect rote copy-pasting vs. true causal understanding.

Scenario: ${scenario.title} (${scenario.subject})
Prompt: ${scenario.prompt}
${labSummary}

Target Concept Graph Nodes:
${conceptsList}

Rules:
1. Ask ONE crisp, targeted Socratic cross-examination question per turn (2-3 sentences max) probing any untested or weak concept, OR testing edge cases if they answered well.
2. Mark each concept status accurately as "untested", "probing", "mastered", or "misconception" with a short note.
3. If the student has completed at least 2 student turns and either demonstrated mastery across concepts or completed 3 turns, set "completed": true and give a concise closing verdict.
4. Respond ONLY with valid JSON matching this exact schema:
{
  "examinerReply": "string",
  "latestStudentSignal": "causal" | "shallow" | "misconception",
  "masteryScore": number (0-100),
  "authenticityScore": number (0-100),
  "misconceptionsDetected": string[],
  "remediationPlan": string[],
  "completed": boolean,
  "conceptUpdates": {
    "<conceptId>": { "status": "untested"|"probing"|"mastered"|"misconception", "note": "short reason" }
  }
}`;
}

function extractJsonObject(raw: string): Record<string, unknown> | null {
  try {
    return JSON.parse(raw);
  } catch {
    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) return null;
    try {
      return JSON.parse(match[0]);
    } catch {
      return null;
    }
  }
}

async function callLLMProvider(
  provider: "gemini" | "openai" | "anthropic",
  apiKey: string,
  systemPrompt: string,
  turns: DefenseTurn[]
): Promise<{ parsed: Record<string, unknown>; providerLabel: string } | null> {
  const transcript = turns
    .map((t) => `${t.role === "student" ? "Student" : "Examiner"}: ${t.text}`)
    .join("\n\n");

  const userPrompt = `Conversation transcript so far:\n${transcript}\n\nEvaluate the latest student response and return the JSON object.`;

  if (provider === "gemini") {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
      apiKey
    )}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.3,
        },
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    const parsed = typeof text === "string" ? extractJsonObject(text) : null;
    return parsed ? { parsed, providerLabel: "Gemini 2.5 Flash" } : null;
  }

  if (provider === "openai") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        temperature: 0.3,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.choices?.[0]?.message?.content;
    const parsed = typeof text === "string" ? extractJsonObject(text) : null;
    return parsed ? { parsed, providerLabel: "OpenAI GPT-4o-mini" } : null;
  }

  if (provider === "anthropic") {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-3-5-haiku-latest",
        max_tokens: 700,
        system: systemPrompt,
        messages: [{ role: "user", content: userPrompt }],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.content?.[0]?.text;
    const parsed = typeof text === "string" ? extractJsonObject(text) : null;
    return parsed ? { parsed, providerLabel: "Anthropic Claude" } : null;
  }

  return null;
}

function resolveProviderCredentials(settings?: AIProviderSettings): {
  provider: "gemini" | "openai" | "anthropic" | "demo";
  apiKey?: string;
} {
  if (settings?.provider === "demo") return { provider: "demo" };

  if (settings?.provider && settings.provider !== "auto" && settings.apiKey?.trim()) {
    return { provider: settings.provider, apiKey: settings.apiKey.trim() };
  }

  if (settings?.apiKey?.trim()) {
    const key = settings.apiKey.trim();
    if (key.startsWith("sk-ant-")) return { provider: "anthropic", apiKey: key };
    if (key.startsWith("sk-")) return { provider: "openai", apiKey: key };
    return { provider: "gemini", apiKey: key };
  }

  if (process.env.GEMINI_API_KEY) {
    return { provider: "gemini", apiKey: process.env.GEMINI_API_KEY };
  }
  if (process.env.OPENAI_API_KEY) {
    return { provider: "openai", apiKey: process.env.OPENAI_API_KEY };
  }
  if (process.env.ANTHROPIC_API_KEY) {
    return { provider: "anthropic", apiKey: process.env.ANTHROPIC_API_KEY };
  }

  return { provider: "demo" };
}

export async function evaluateDefenseTurn(
  input: EngineEvaluationInput
): Promise<EngineEvaluationOutput> {
  const creds = resolveProviderCredentials(input.settings);

  if (creds.provider !== "demo" && creds.apiKey) {
    try {
      const systemPrompt = buildSystemPrompt(input.scenario, input.labEvaluation);
      const llmRes = await callLLMProvider(
        creds.provider,
        creds.apiKey,
        systemPrompt,
        input.turns
      );

      if (llmRes) {
        const { parsed, providerLabel } = llmRes;
        const baseConcepts = {
          ...buildInitialConcepts(input.scenario),
          ...input.currentConcepts,
        };
        const rawUpdates = (parsed.conceptUpdates ?? {}) as Record<
          string,
          { status?: ConceptNodeStatus; note?: string }
        >;

        for (const c of input.scenario.concepts) {
          const upd = rawUpdates[c.id];
          if (upd && upd.status) {
            baseConcepts[c.id] = {
              status: upd.status,
              note: upd.note ?? baseConcepts[c.id]?.note,
            };
          }
        }

        const masteryScore = Math.max(
          0,
          Math.min(100, Number(parsed.masteryScore ?? 60))
        );
        const authenticityScore = Math.max(
          0,
          Math.min(100, Number(parsed.authenticityScore ?? 65))
        );

        const signal =
          parsed.latestStudentSignal === "causal" ||
          parsed.latestStudentSignal === "misconception"
            ? parsed.latestStudentSignal
            : "shallow";

        return {
          examinerReply: String(
            parsed.examinerReply ??
              "Explain the underlying causal mechanism behind your previous statement."
          ),
          updatedConcepts: baseConcepts,
          masteryScore,
          authenticityScore,
          verdict: computeVerdict(masteryScore, authenticityScore),
          misconceptionsDetected: Array.isArray(parsed.misconceptionsDetected)
            ? parsed.misconceptionsDetected.map(String)
            : [],
          remediationPlan: Array.isArray(parsed.remediationPlan)
            ? parsed.remediationPlan.map(String)
            : [],
          latestStudentSignal: signal,
          completed: Boolean(parsed.completed),
          providerUsed: providerLabel,
        };
      }
    } catch {
      // Gracefully fall back to Smart Socratic Demo Engine
    }
  }

  return runSmartSocraticFallback(input);
}
