import { LabConfig, LabEvaluationResult } from "./types";

export function evaluateLabCode(
  labConfig: LabConfig,
  submittedCode: string
): LabEvaluationResult {
  const code = submittedCode || "";
  const results = labConfig.checks.map((check) => {
    let passed = true;

    if (check.mustMatchAny && check.mustMatchAny.length > 0) {
      passed = check.mustMatchAny.some((pattern) => {
        const regex = new RegExp(pattern, "im");
        return regex.test(code);
      });
    }

    if (passed && check.mustNotMatch) {
      const forbid = new RegExp(check.mustNotMatch, "im");
      if (forbid.test(code)) {
        passed = false;
      }
    }

    return {
      id: check.id,
      label: check.label,
      description: check.description,
      passed,
    };
  });

  const passedCount = results.filter((r) => r.passed).length;
  return {
    passedCount,
    totalCount: results.length,
    allPassed: passedCount === results.length,
    results,
  };
}
