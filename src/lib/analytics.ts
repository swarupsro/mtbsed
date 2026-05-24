import type {
  ApplicationRecord,
  DashboardSummary,
  ExposureType
} from "@/types/application";

export function buildDashboardSummary(
  applications: ApplicationRecord[]
): DashboardSummary {
  const totalApplications = applications.length;
  const averageReadiness =
    totalApplications === 0
      ? 0
      : Math.round(
          applications.reduce((sum, app) => sum + app.readiness.score, 0) /
            totalApplications
        );

  return {
    totalApplications,
    webApplications: applications.filter((app) => app.appType === "Web").length,
    mobileApplications: applications.filter((app) => app.appType === "Mobile").length,
    hybridApplications: applications.filter((app) => app.appType === "Hybrid").length,
    productionScope: applications.filter((app) =>
      app.environments.some((env) => /prod|live/i.test(env))
    ).length,
    testScope: applications.filter((app) =>
      app.environments.some((env) => /uat|test/i.test(env))
    ).length,
    internalOnly: applications.filter((app) => app.exposure === "Internal only").length,
    internetFacing: applications.filter((app) =>
      ["Internet-facing", "Mixed"].includes(app.exposure as ExposureType)
    ).length,
    averageReadiness,
    missingItems: applications.reduce(
      (sum, app) => sum + app.missingItems.length,
      0
    ),
    environmentDistribution: countValues(
      applications.flatMap((app) => app.environments)
    ),
    exposureDistribution: countValues(applications.map((app) => app.exposure)),
    platformDistribution: countValues(
      applications.flatMap((app) =>
        app.technologyStack.length > 0
          ? app.technologyStack
          : [app.platform || app.appType || "Unknown"]
      )
    ).slice(0, 8),
    dbDistribution: countValues(
      applications.map((app) => app.dbType || "Unknown")
    ),
    readinessDistribution: countValues(
      applications.map((app) => app.readiness.status)
    ),
    integrationDistribution: countValues(
      applications.flatMap((app) =>
        app.integrations.length > 0 ? app.integrations : ["No integration captured"]
      )
    ).slice(0, 10)
  };
}

export function countValues(values: string[]) {
  const counts = values.reduce<Record<string, number>>((acc, value) => {
    const key = value || "Unknown";
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
}

export function flattenApplicationsForExport(applications: ApplicationRecord[]) {
  return applications.map((app) => ({
    "Application Name": app.applicationName,
    Description: app.description,
    "Business Owner": app.businessOwner || "",
    Department: app.department || "",
    Type: app.appType,
    Environment: app.environments.join(", "),
    Exposure: app.exposure,
    URL: app.applicationUrl || "",
    "App Server IP": app.appServerIp || "",
    "Web Server IP": app.webServerIp || "",
    "DB Server IP": app.dbServerIp || "",
    "DB Type": app.dbType || "",
    "DB Version": app.dbVersion || "",
    "OS Version": app.osVersion || "",
    Platform: app.platform || "",
    "Technology Stack": app.technologyStack.join(", "),
    Integrations: app.integrations.join(", "),
    "Test Users": app.testUsers || "",
    "Data Flow Diagram": app.documents.dataFlowDiagram ? "Yes" : "No",
    "Network Diagram": app.documents.networkDiagram ? "Yes" : "No",
    "APK/IPA": app.documents.apkIpa ? "Yes" : "No",
    "Pentest Types": app.suggestedPentestTypes.join(", "),
    "Readiness Score": app.readiness.score,
    "Readiness Status": app.readiness.status,
    "Missing Items": app.missingItems.length,
    "Source File": app.sourceFileName,
    "Uploaded At": app.uploadedAt
  }));
}

export function flattenMissingForExport(applications: ApplicationRecord[]) {
  return applications.flatMap((app) =>
    app.missingItems.map((item) => ({
      "Application Name": app.applicationName,
      Type: app.appType,
      Environment: app.environments.join(", "),
      Sheet: item.sheet,
      "Missing Item": item.label,
      Reason: item.reason,
      "Readiness Score": app.readiness.score,
      "Readiness Status": app.readiness.status,
      "Source File": app.sourceFileName
    }))
  );
}
