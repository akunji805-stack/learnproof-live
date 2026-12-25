import { NextRequest, NextResponse } from "next/server";
import { evaluateDefenseTurn } from "@/lib/ai/engine";
import { getSessionById, upsertSession } from "@/lib/db";
import { evaluateLabCode } from "@/lib/lab-evaluator";
import { getScenarioById } from "@/lib/scenarios";
import {
  AIProviderSettings,
  ConceptRuntimeState,
  DefenseSession,
  DefenseTurn,
  LabEvaluationResult,
  Scenario,
} from "@/lib/types";

interface DefenseRequestBody {
  sessionId?: string;
  scenarioId: string;
  customScenario?: Scenario;
  studentName?: string;
  cohort?: string;
  studentMessage: string;
  voiceUsed?: boolean;
  submittedCode?: string;
  settings?: AIProviderSettings;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as DefenseRequestBody;
    const scenario = body.customScenario ?? getScenarioById(body.scenarioId);
    if (!scenario) {
      return NextResponse.json({ error: "Scenario not found" }, { status: 404 });
    }

    const messageText = (body.studentMessage ?? "").trim();
    if (!messageText) {
      return NextResponse.json(
        { error: "Student explanation cannot be empty" },
        { status: 400 }
      );
    }

    const existing = body.sessionId ? getSessionById(body.sessionId) : undefined;
    const now = new Date().toISOString();

    let labEvaluation: LabEvaluationResult | undefined;
    const activeCode = body.submittedCode ?? existing?.submittedCode;
    if (scenario.track === "devops-lab" && scenario.labConfig && activeCode !== undefined) {
      labEvaluation = evaluateLabCode(scenario.labConfig, activeCode);
    }

    const studentTurn: DefenseTurn = {
      id: `turn-${Date.now()}-s`,
      role: "student",
      text: messageText,
      timestamp: now,
      voiceUsed: Boolean(body.voiceUsed),
    };

    const priorTurns = existing?.turns ?? [];
    const nextTurns = [...priorTurns, studentTurn];

    const initialConcepts: Record<string, ConceptRuntimeState> = {};
    for (const c of scenario.concepts) {
      initialConcepts[c.id] = existing?.conceptStates[c.id] ?? { status: "untested" };
    }

    const evaluation = await evaluateDefenseTurn({
      scenario,
      turns: nextTurns,
      currentConcepts: initialConcepts,
      labEvaluation,
      settings: body.settings,
    });

    studentTurn.signal = evaluation.latestStudentSignal;

    const examinerTurn: DefenseTurn = {
      id: `turn-${Date.now() + 1}-e`,
      role: "examiner",
      text: evaluation.examinerReply,
      timestamp: new Date().toISOString(),
      signal: "probe",
    };

    const session: DefenseSession = {
      id: existing?.id ?? `sess-${Date.now()}`,
      studentName: (body.studentName || existing?.studentName || "Demo Candidate").trim(),
      cohort: (body.cohort || existing?.cohort || "Agora-Sprint-HCM").trim(),
      scenarioId: scenario.id,
      scenarioTitle: scenario.title,
      track: scenario.track,
      createdAt: existing?.createdAt ?? now,
      initialSubmission: existing?.initialSubmission ?? messageText,
      submittedCode: activeCode,
      labChecksPassed: labEvaluation?.passedCount ?? existing?.labChecksPassed,
      labChecksTotal: labEvaluation?.totalCount ?? existing?.labChecksTotal,
      turns: [...nextTurns, examinerTurn],
      conceptStates: evaluation.updatedConcepts,
      masteryScore: evaluation.masteryScore,
      authenticityScore: evaluation.authenticityScore,
      verdict: evaluation.verdict,
      misconceptionsDetected: evaluation.misconceptionsDetected,
      remediationPlan: evaluation.remediationPlan,
      aiProviderUsed: evaluation.providerUsed,
      completed: evaluation.completed,
    };

    upsertSession(session);

    return NextResponse.json({
      session,
      labEvaluation,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to evaluate oral defense turn" },
      { status: 500 }
    );
  }
}
