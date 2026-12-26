export type TrackType = "oral-academic" | "devops-lab";

export type ConceptNodeStatus =
  | "untested"
  | "probing"
  | "mastered"
  | "misconception";

export interface ConceptNode {
  id: string;
  label: string;
  description: string;
  prerequisiteIds: string[];
  x: number; // SVG coordinate 0..600
  y: number; // SVG coordinate 0..260
}

export interface LabCheck {
  id: string;
  label: string;
  description: string;
  /** Regex pattern(s) that must match the fixed code */
  mustMatchAny?: string[];
  /** Regex pattern that must NOT match the fixed code */
  mustNotMatch?: string;
}

export interface LabConfig {
  language: "dockerfile" | "typescript";
  filename: string;
  brokenCode: string;
  referenceFix: string;
  checks: LabCheck[];
}

export interface MisconceptionRule {
  id: string;
  label: string;
  conceptId: string;
  triggers: string[];
  probeQuestion: string;
  remediationTip: string;
}

export interface Scenario {
  id: string;
  track: TrackType;
  subject: string;
  title: string;
  difficulty: "Intermediate" | "Advanced";
  estimatedMinutes: number;
  prompt: string;
  starterPromptHint: string;
  goodAnswerSample: string;
  shallowAnswerSample: string;
  concepts: ConceptNode[];
  causalSignals: {
    conceptId: string;
    keywords: string[];
    masteredNote: string;
  }[];
  misconceptionRules: MisconceptionRule[];
  followUpQuestions: {
    conceptId: string;
    question: string;
  }[];
  labConfig?: LabConfig;
}

export interface DefenseTurn {
  id: string;
  role: "student" | "examiner";
  text: string;
  timestamp: string;
  voiceUsed?: boolean;
  signal?: "causal" | "shallow" | "misconception" | "probe";
}

export type SessionVerdict =
  | "Verified Mastery"
  | "Partial Understanding"
  | "Rote / AI-Copy Risk";

export interface ConceptRuntimeState {
  status: ConceptNodeStatus;
  note?: string;
}

export type TeacherReviewStatus = "pending" | "approved" | "flagged" | "override";

export interface TeacherReview {
  status: TeacherReviewStatus;
  teacherName: string;
  finalScore: number;
  finalVerdict: SessionVerdict;
  feedbackNote: string;
  reviewedAt: string;
}

export interface DefenseSession {
  id: string;
  studentName: string;
  cohort: string;
  scenarioId: string;
  scenarioTitle: string;
  track: TrackType;
  createdAt: string;
  initialSubmission: string;
  submittedCode?: string;
  labChecksPassed?: number;
  labChecksTotal?: number;
  turns: DefenseTurn[];
  conceptStates: Record<string, ConceptRuntimeState>;
  masteryScore: number;
  authenticityScore: number;
  verdict: SessionVerdict;
  misconceptionsDetected: string[];
  remediationPlan: string[];
  aiProviderUsed: string;
  completed: boolean;
  teacherReview?: TeacherReview;
}

export interface LabEvaluationResult {
  passedCount: number;
  totalCount: number;
  allPassed: boolean;
  results: {
    id: string;
    label: string;
    description: string;
    passed: boolean;
  }[];
}

export interface AIProviderSettings {
  provider: "auto" | "gemini" | "openai" | "anthropic" | "demo";
  apiKey?: string;
}
