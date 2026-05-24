export type AppType = "Web" | "Mobile" | "Hybrid" | "Unknown";

export type ExposureType =
  | "Internet-facing"
  | "Internal only"
  | "Mixed"
  | "Unknown";

export type ReadinessStatus = "Ready" | "Partially Ready" | "Not Ready";

export type ChecklistSheet = "General Information" | "Web App" | "Mobile App";

export interface ChecklistItem {
  id: string;
  sheet: ChecklistSheet;
  label: string;
  environment?: string;
  information: string;
  remarks?: string;
  required: boolean;
  missing: boolean;
  normalizedKey?: string;
}

export interface MissingItem {
  sheet: ChecklistSheet | "Derived";
  label: string;
  reason: string;
}

export interface ReadinessCheck {
  key: string;
  label: string;
  passed: boolean;
  weight: number;
}

export interface ReadinessResult {
  score: number;
  status: ReadinessStatus;
  checks: ReadinessCheck[];
}

export interface RequiredDocuments {
  dataFlowDiagram: boolean;
  networkDiagram: boolean;
  apkIpa: boolean;
}

export interface ApplicationRecord {
  id: string;
  sourceFileName: string;
  uploadedAt: string;
  applicationName: string;
  description: string;
  businessOwner?: string;
  department?: string;
  appType: AppType;
  environments: string[];
  exposure: ExposureType;
  applicationUrl?: string;
  appServerIp?: string;
  webServerIp?: string;
  dbServerIp?: string;
  dbType?: string;
  dbVersion?: string;
  osVersion?: string;
  platform?: string;
  technologyStack: string[];
  integrations: string[];
  testUsers?: string;
  documents: RequiredDocuments;
  suggestedPentestTypes: string[];
  readiness: ReadinessResult;
  missingItems: MissingItem[];
  sheets: {
    general: ChecklistItem[];
    web: ChecklistItem[];
    mobile: ChecklistItem[];
  };
}

export interface DashboardSummary {
  totalApplications: number;
  webApplications: number;
  mobileApplications: number;
  hybridApplications: number;
  productionScope: number;
  testScope: number;
  internalOnly: number;
  internetFacing: number;
  averageReadiness: number;
  missingItems: number;
  environmentDistribution: Array<{ name: string; value: number }>;
  exposureDistribution: Array<{ name: string; value: number }>;
  platformDistribution: Array<{ name: string; value: number }>;
  dbDistribution: Array<{ name: string; value: number }>;
  readinessDistribution: Array<{ name: string; value: number }>;
  integrationDistribution: Array<{ name: string; value: number }>;
}

export interface UploadResult {
  created: ApplicationRecord[];
  errors: Array<{
    fileName: string;
    message: string;
  }>;
}
