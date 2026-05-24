import type {
  ApplicationRecord,
  MissingItem,
  ReadinessResult
} from "@/types/application";
import { hasValue } from "@/lib/text";

type ReadinessInput = Pick<
  ApplicationRecord,
  | "description"
  | "applicationUrl"
  | "appServerIp"
  | "webServerIp"
  | "dbServerIp"
  | "dbType"
  | "dbVersion"
  | "testUsers"
  | "documents"
  | "platform"
  | "technologyStack"
  | "integrations"
>;

export function calculateReadiness(input: ReadinessInput): ReadinessResult {
  const checks = [
    {
      key: "description",
      label: "Application description provided",
      passed: hasValue(input.description),
      weight: 12
    },
    {
      key: "url",
      label: "Application URL provided",
      passed: hasValue(input.applicationUrl),
      weight: 12
    },
    {
      key: "serverIp",
      label: "Server IP provided",
      passed: hasValue(input.appServerIp) || hasValue(input.webServerIp),
      weight: 14
    },
    {
      key: "dbInfo",
      label: "DB info provided",
      passed:
        hasValue(input.dbServerIp) ||
        hasValue(input.dbType) ||
        hasValue(input.dbVersion),
      weight: 12
    },
    {
      key: "testUsers",
      label: "Test users provided",
      passed: hasValue(input.testUsers),
      weight: 12
    },
    {
      key: "documents",
      label: "Network and data flow documents provided",
      passed: input.documents.dataFlowDiagram && input.documents.networkDiagram,
      weight: 14
    },
    {
      key: "platform",
      label: "Platform or technology stack provided",
      passed:
        hasValue(input.platform) ||
        (Array.isArray(input.technologyStack) && input.technologyStack.length > 0),
      weight: 12
    },
    {
      key: "integrations",
      label: "Integration info provided",
      passed: Array.isArray(input.integrations) && input.integrations.length > 0,
      weight: 12
    }
  ];

  const totalWeight = checks.reduce((sum, check) => sum + check.weight, 0);
  const achieved = checks.reduce(
    (sum, check) => sum + (check.passed ? check.weight : 0),
    0
  );
  const score = Math.round((achieved / totalWeight) * 100);

  return {
    score,
    status:
      score >= 80 ? "Ready" : score >= 45 ? "Partially Ready" : "Not Ready",
    checks
  };
}

export function readinessMissingItems(
  readiness: ReadinessResult
): MissingItem[] {
  return readiness.checks
    .filter((check) => !check.passed)
    .map((check) => ({
      sheet: "Derived" as const,
      label: check.label,
      reason: "Required for pentest readiness scoring"
    }));
}
