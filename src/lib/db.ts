import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DefenseSession } from "./types";

const PRIMARY_DATA_DIR = path.join(process.cwd(), "data");
const PRIMARY_DB_PATH = path.join(PRIMARY_DATA_DIR, "learnproof-db.json");
const FALLBACK_DB_PATH = path.join(os.tmpdir(), "learnproof-db.json");

function resolveWritableDbPath(): string {
  try {
    if (!fs.existsSync(PRIMARY_DATA_DIR)) {
      fs.mkdirSync(PRIMARY_DATA_DIR, { recursive: true });
    }
    fs.accessSync(PRIMARY_DATA_DIR, fs.constants.W_OK);
    return PRIMARY_DB_PATH;
  } catch {
    return FALLBACK_DB_PATH;
  }
}

const SEED_SESSIONS: DefenseSession[] = [
  {
    id: "sess-seed-1",
    studentName: "Minh Nguyen",
    cohort: "HCM-Econ-101",
    scenarioId: "econ-elasticity-paradox",
    scenarioTitle: "Price Elasticity & Total Revenue Paradox",
    track: "oral-academic",
    createdAt: "2026-12-24T09:15:00.000Z",
    initialSubmission:
      "Because iced lattes have many nearby cafe substitutes, demand is price elastic (|PED| > 1). Raising prices 15% caused quantity demanded to fall ~21%, outweighing the price gain in TR = P × Q.",
    turns: [
      {
        id: "t1",
        role: "student",
        text: "Because iced lattes have many nearby cafe substitutes, demand is price elastic (|PED| > 1). Raising prices 15% caused quantity demanded to fall ~21%, outweighing the price gain in TR = P × Q.",
        timestamp: "2026-12-24T09:15:00.000Z",
        signal: "causal",
      },
      {
        id: "t2",
        role: "examiner",
        text: "Strong causal chain on TR = P × Q. Suppose Saigon Roast introduces a signature loyalty blend that reduces substitute appeal so |PED| drops to 0.4. What happens to revenue after a 15% hike?",
        timestamp: "2026-12-24T09:15:25.000Z",
        signal: "probe",
      },
      {
        id: "t3",
        role: "student",
        text: "With |PED| = 0.4, quantity only falls 6% when price rises 15%, so total revenue rises because the price effect dominates.",
        timestamp: "2026-12-24T09:16:00.000Z",
        voiceUsed: true,
        signal: "causal",
      },
    ],
    conceptStates: {
      "law-of-demand": { status: "mastered", note: "Clear causal price-quantity link." },
      substitutes: { status: "mastered", note: "Connected cafe competition to elasticity." },
      elasticity: { status: "mastered", note: "Quantified |PED| < 1 vs > 1 scenarios." },
      "revenue-test": { status: "mastered", note: "Applied TR = P × Q accurately." },
    },
    masteryScore: 94,
    authenticityScore: 96,
    verdict: "Verified Mastery",
    misconceptionsDetected: [],
    remediationPlan: ["Ready for cross-price elasticity & profit margin optimization."],
    aiProviderUsed: "Verified Cohort Baseline",
    completed: true,
    teacherReview: {
      status: "approved",
      teacherName: "Prof. Serena Vo",
      finalScore: 95,
      finalVerdict: "Verified Mastery",
      feedbackNote: "Clear explanation of |PED| < 1 vs > 1 under follow-up questioning. Approved.",
      reviewedAt: "2026-12-24T09:40:00.000Z",
    },
  },
  {
    id: "sess-seed-2",
    studentName: "Arafat Rahman",
    cohort: "HCM-Econ-101",
    scenarioId: "econ-elasticity-paradox",
    scenarioTitle: "Price Elasticity & Total Revenue Paradox",
    track: "oral-academic",
    createdAt: "2026-12-24T10:30:00.000Z",
    initialSubmission:
      "When prices go up, the demand curve shifts left so the shop loses profit and customers stop coming.",
    turns: [
      {
        id: "t1",
        role: "student",
        text: "When prices go up, the demand curve shifts left so the shop loses profit and customers stop coming.",
        timestamp: "2026-12-24T10:30:00.000Z",
        signal: "misconception",
      },
      {
        id: "t2",
        role: "examiner",
        text: "Careful: does raising the latte's own price shift the demand curve, or move along it? Also, we only observed Total Revenue falling—not profit.",
        timestamp: "2026-12-24T10:30:20.000Z",
        signal: "probe",
      },
      {
        id: "t3",
        role: "student",
        text: "I think raising price always shifts demand down and reduces profit.",
        timestamp: "2026-12-24T10:31:00.000Z",
        signal: "shallow",
      },
    ],
    conceptStates: {
      "law-of-demand": {
        status: "misconception",
        note: "Confused movement along curve with demand curve shift.",
      },
      substitutes: { status: "untested" },
      elasticity: { status: "probing", note: "Did not compare %ΔQ vs %ΔP." },
      "revenue-test": {
        status: "misconception",
        note: "Conflated Total Revenue (P × Q) with Profit.",
      },
    },
    masteryScore: 38,
    authenticityScore: 44,
    verdict: "Rote / AI-Copy Risk",
    misconceptionsDetected: [
      "Confused 'Demand Shift' with 'Quantity Demanded'",
      "Conflated Total Revenue with Profit",
    ],
    remediationPlan: [
      "Complete 3-minute drill: Movement along curve vs. Demand curve shifts.",
      "Separate Total Revenue (P × Q) from Profit (TR − TC).",
    ],
    aiProviderUsed: "Verified Cohort Baseline",
    completed: true,
  },
  {
    id: "sess-seed-3",
    studentName: "Linh Tran",
    cohort: "VisionTech-DevOps-04",
    scenarioId: "devops-docker-hardening",
    scenarioTitle: "Harden & Optimize a Broken Production Dockerfile",
    track: "devops-lab",
    createdAt: "2026-12-24T11:45:00.000Z",
    initialSubmission:
      "Pinned node:20-alpine multi-stage build, copied package*.json before source so npm ci stays cached, removed COPY .env, and added USER node.",
    labChecksPassed: 4,
    labChecksTotal: 4,
    turns: [
      {
        id: "t1",
        role: "student",
        text: "Pinned node:20-alpine multi-stage build, copied package*.json before source so npm ci stays cached, removed COPY .env, and added USER node.",
        timestamp: "2026-12-24T11:45:00.000Z",
        signal: "causal",
      },
      {
        id: "t2",
        role: "examiner",
        text: "All 4 automated checks passed. Quick defense: if a teammate edits src/page.tsx, why does npm ci NOT re-run in your updated Dockerfile?",
        timestamp: "2026-12-24T11:45:25.000Z",
        signal: "probe",
      },
      {
        id: "t3",
        role: "student",
        text: "Because package.json and package-lock.json checksums didn't change, Docker reuses the cached npm ci layer and only invalidates from COPY . . downward.",
        timestamp: "2026-12-24T11:46:00.000Z",
        voiceUsed: true,
        signal: "causal",
      },
    ],
    conceptStates: {
      "layer-caching": { status: "mastered", note: "Understood layer checksum invalidation." },
      "multi-stage": { status: "mastered", note: "Applied multi-stage slim runner." },
      "least-privilege": { status: "mastered", note: "Switched runtime to non-root USER node." },
      "secret-hygiene": { status: "mastered", note: "Kept .env out of image layers." },
    },
    masteryScore: 96,
    authenticityScore: 95,
    verdict: "Verified Mastery",
    misconceptionsDetected: [],
    remediationPlan: ["Verified ready for production CI/CD container pipelines."],
    aiProviderUsed: "Verified Cohort Baseline",
    completed: true,
  },
  {
    id: "sess-seed-4",
    studentName: "David Pham",
    cohort: "VisionTech-DevOps-04",
    scenarioId: "devops-race-nplus1",
    scenarioTitle: "Fix Checkout Race Condition & N+1 Query",
    track: "devops-lab",
    createdAt: "2026-12-24T13:10:00.000Z",
    initialSubmission:
      "I wrapped the loop in a transaction and added an in-memory JS lock variable so two users can't buy at the same time.",
    labChecksPassed: 2,
    labChecksTotal: 4,
    turns: [
      {
        id: "t1",
        role: "student",
        text: "I wrapped the loop in a transaction and added an in-memory JS lock variable so two users can't buy at the same time.",
        timestamp: "2026-12-24T13:10:00.000Z",
        signal: "misconception",
      },
      {
        id: "t2",
        role: "examiner",
        text: "Wait: if you scale to 4 Node.js pods behind a load balancer, will an in-memory JS lock stop concurrent pods from overselling? And you still have an N+1 query inside the loop.",
        timestamp: "2026-12-24T13:10:25.000Z",
        signal: "probe",
      },
    ],
    conceptStates: {
      "toctou-race": { status: "probing", note: "Recognized race but used local memory lock." },
      "atomic-tx": {
        status: "misconception",
        note: "Assumed process-local JS lock works across scaled instances.",
      },
      idempotency: { status: "untested" },
      "n-plus-one": { status: "misconception", note: "Left per-item await query inside loop." },
    },
    masteryScore: 49,
    authenticityScore: 62,
    verdict: "Partial Understanding",
    misconceptionsDetected: [
      "Relied on In-Memory JS Lock Across Scaled Servers",
    ],
    remediationPlan: [
      "Replace local JS locks with atomic SQL conditional updates (`WHERE stock >= ?`).",
      "Batch product price lookups using `WHERE id IN (...)` outside the loop.",
    ],
    aiProviderUsed: "Verified Cohort Baseline",
    completed: true,
  },
];

function ensureDb(): DefenseSession[] {
  const dbPath = resolveWritableDbPath();
  try {
    if (!fs.existsSync(dbPath)) {
      fs.writeFileSync(dbPath, JSON.stringify(SEED_SESSIONS, null, 2), "utf8");
      return SEED_SESSIONS;
    }
    const raw = fs.readFileSync(dbPath, "utf8");
    const parsed = JSON.parse(raw) as DefenseSession[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_SESSIONS;
  } catch {
    return SEED_SESSIONS;
  }
}

export function listSessions(): DefenseSession[] {
  const sessions = ensureDb();
  return [...sessions].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function getSessionById(id: string): DefenseSession | undefined {
  return ensureDb().find((s) => s.id === id);
}

export function upsertSession(session: DefenseSession): DefenseSession {
  const sessions = ensureDb();
  const idx = sessions.findIndex((s) => s.id === session.id);
  if (idx >= 0) {
    sessions[idx] = session;
  } else {
    sessions.unshift(session);
  }
  const dbPath = resolveWritableDbPath();
  try {
    fs.writeFileSync(dbPath, JSON.stringify(sessions, null, 2), "utf8");
  } catch {
    // Ignore disk write issues in read-only runtimes
  }
  return session;
}
