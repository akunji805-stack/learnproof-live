import { NextRequest, NextResponse } from "next/server";
import { evaluateLabCode } from "@/lib/lab-evaluator";
import { getScenarioById } from "@/lib/scenarios";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      scenarioId: string;
      submittedCode: string;
    };
    const scenario = getScenarioById(body.scenarioId);
    if (!scenario || !scenario.labConfig) {
      return NextResponse.json(
        { error: "DevOps lab scenario not found" },
        { status: 404 }
      );
    }

    const evaluation = evaluateLabCode(scenario.labConfig, body.submittedCode ?? "");
    return NextResponse.json(evaluation);
  } catch {
    return NextResponse.json(
      { error: "Failed to run automated lab checks" },
      { status: 500 }
    );
  }
}
