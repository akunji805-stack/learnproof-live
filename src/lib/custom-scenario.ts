import { ConceptNode, Scenario } from "./types";

export interface CustomScenarioDraft {
  title: string;
  subject: string;
  prompt: string;
  conceptsInput: string; // comma-separated concepts e.g. "Rate Limiting, Token Bucket, Redis Atomic Lua, Graceful Degradation"
  codeContext?: string;
}

const DEFAULT_CONCEPT_POSITIONS = [
  { x: 95, y: 130 },
  { x: 255, y: 60 },
  { x: 325, y: 195 },
  { x: 500, y: 125 },
];

const STOP_WORDS = new Set([
  "about",
  "after",
  "explain",
  "should",
  "would",
  "could",
  "their",
  "there",
  "these",
  "those",
  "which",
  "where",
  "while",
  "using",
  "between",
  "under",
  "when",
  "what",
  "with",
  "from",
  "that",
  "this",
  "into",
  "your",
  "have",
  "does",
  "they",
  "them",
]);

function extractFallbackConcepts(prompt: string): string[] {
  const words = prompt
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 5 && !STOP_WORDS.has(w.toLowerCase()));
  const unique = Array.from(new Set(words.map((w) => w[0].toUpperCase() + w.slice(1))));
  const picked = unique.slice(0, 3);
  while (picked.length < 3) {
    picked.push(
      ["Core Mechanism", "Edge-Case Reasoning", "Trade-Off Analysis"][picked.length]
    );
  }
  picked.push("Causal Synthesis");
  return picked;
}

export function buildCustomScenario(draft: CustomScenarioDraft): Scenario {
  const title = draft.title.trim() || "Custom Oral Defense Challenge";
  const subject = draft.subject.trim() || "Custom Topic";
  const rawPrompt = draft.prompt.trim();
  const fullPrompt = draft.codeContext?.trim()
    ? `${rawPrompt}\n\nReference Snippet:\n${draft.codeContext.trim()}`
    : rawPrompt;

  const parsedConcepts = draft.conceptsInput
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 4);

  const labels =
    parsedConcepts.length >= 2
      ? parsedConcepts
      : extractFallbackConcepts(rawPrompt || title);

  const concepts: ConceptNode[] = labels.map((label, idx) => {
    const pos = DEFAULT_CONCEPT_POSITIONS[idx % DEFAULT_CONCEPT_POSITIONS.length];
    const id = `custom-c${idx + 1}`;
    const prerequisiteIds =
      idx === 0
        ? []
        : idx === labels.length - 1 && labels.length >= 3
        ? [`custom-c${idx - 1}`, `custom-c${idx}`]
        : [`custom-c${idx}`];

    return {
      id,
      label,
      description: `Causal understanding and real-world application of ${label}.`,
      prerequisiteIds,
      x: pos.x,
      y: pos.y,
    };
  });

  const causalSignals = concepts.map((c) => {
    const tokens = c.label
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    return {
      conceptId: c.id,
      keywords: Array.from(new Set([...tokens, c.label.toLowerCase()])),
      masteredNote: `Demonstrated causal reasoning on ${c.label}.`,
    };
  });

  const followUpQuestions = concepts.map((c, idx) => ({
    conceptId: c.id,
    question:
      idx % 2 === 0
        ? `How does "${c.label}" directly cause or prevent failure in this scenario? Walk through a concrete step-by-step example.`
        : `What breaks or changes if "${c.label}" is violated or pushed to an extreme edge case?`,
  }));

  return {
    id: `custom-${Date.now()}`,
    track: "oral-academic",
    subject,
    title,
    difficulty: "Advanced",
    estimatedMinutes: 3,
    prompt: fullPrompt,
    starterPromptHint:
      "Defend the step-by-step causal mechanism, assumptions, and failure edge cases.",
    goodAnswerSample: `Because ${labels[0]} drives ${labels[1] ?? "the system"}, failing to account for ${labels[labels.length - 1]} causes a breakdown under edge cases; therefore we must enforce ${labels.join(" and ")} together.`,
    shallowAnswerSample: `This works because it is standard best practice and makes the system better.`,
    concepts,
    causalSignals,
    misconceptionRules: [],
    followUpQuestions,
  };
}
