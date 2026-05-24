import type { ApplicationRecord } from "@/types/application";

export const sampleApplications: ApplicationRecord[] = [
  {
    id: "sample-internet-banking",
    sourceFileName: "Internet_Banking_VAPT_Checklist.xlsx",
    uploadedAt: "2026-05-24T08:30:00.000Z",
    applicationName: "Digital Banking Portal",
    description:
      "Customer-facing internet banking portal for retail account access, fund transfer, cards, and service requests.",
    businessOwner: "Digital Banking",
    department: "Retail Banking",
    appType: "Web",
    environments: ["Production/Live", "UAT"],
    exposure: "Internet-facing",
    applicationUrl: "https://digital-portal.internal",
    appServerIp: "10.20.14.21",
    webServerIp: "172.16.8.44",
    dbServerIp: "10.30.4.18",
    dbType: "Oracle",
    dbVersion: "19c",
    osVersion: "RHEL 8.8",
    platform: "Java Spring Boot, Nginx, Oracle",
    technologyStack: ["Java Spring Boot", "Nginx", "Oracle", "REST API"],
    integrations: ["CBS", "MNet", "AD", "Cards", "API"],
    testUsers: "uat_retail_01, uat_retail_02",
    documents: {
      dataFlowDiagram: true,
      networkDiagram: true,
      apkIpa: false
    },
    suggestedPentestTypes: [
      "Web Application VAPT",
      "API Security Testing",
      "Network VA",
      "Configuration Review",
      "Authentication/Authorization Testing",
      "Integration Security Review"
    ],
    readiness: {
      score: 100,
      status: "Ready",
      checks: [
        {
          key: "description",
          label: "Application description provided",
          passed: true,
          weight: 12
        },
        { key: "url", label: "Application URL provided", passed: true, weight: 12 },
        { key: "serverIp", label: "Server IP provided", passed: true, weight: 14 },
        { key: "dbInfo", label: "DB info provided", passed: true, weight: 12 },
        { key: "testUsers", label: "Test users provided", passed: true, weight: 12 },
        {
          key: "documents",
          label: "Network and data flow documents provided",
          passed: true,
          weight: 14
        },
        {
          key: "platform",
          label: "Platform or technology stack provided",
          passed: true,
          weight: 12
        },
        {
          key: "integrations",
          label: "Integration info provided",
          passed: true,
          weight: 12
        }
      ]
    },
    missingItems: [],
    sheets: {
      general: [
        {
          id: "sample-general-name",
          sheet: "General Information",
          label: "Application Name",
          information: "Digital Banking Portal",
          required: true,
          missing: false
        },
        {
          id: "sample-general-desc",
          sheet: "General Information",
          label: "Application Description",
          information:
            "Customer-facing internet banking portal for retail account access.",
          required: true,
          missing: false
        }
      ],
      web: [
        {
          id: "sample-web-url",
          sheet: "Web App",
          label: "Application URL",
          environment: "Production",
          information: "https://digital-portal.internal",
          required: true,
          missing: false
        },
        {
          id: "sample-web-db",
          sheet: "Web App",
          label: "DB Type/Version",
          environment: "Production",
          information: "Oracle 19c",
          required: true,
          missing: false
        }
      ],
      mobile: []
    }
  },
  {
    id: "sample-mobile-wallet",
    sourceFileName: "Mobile_Wallet_Checklist.xlsx",
    uploadedAt: "2026-05-24T08:45:00.000Z",
    applicationName: "Mobile Wallet Platform",
    description:
      "Android and iOS wallet application supporting account overview, bill pay, QR payment, and card controls.",
    businessOwner: "Digital Channels",
    department: "ADC",
    appType: "Mobile",
    environments: ["UAT"],
    exposure: "Mixed",
    applicationUrl: "",
    appServerIp: "10.24.9.12",
    webServerIp: "",
    dbServerIp: "10.30.4.22",
    dbType: "SQL Server",
    dbVersion: "2019",
    osVersion: "Windows Server 2022",
    platform: "Android, iOS, .NET API",
    technologyStack: ["Android", "iOS", ".NET API", "SQL Server"],
    integrations: ["CBS", "Cards", "API", "SMS"],
    testUsers: "wallet_uat_01",
    documents: {
      dataFlowDiagram: true,
      networkDiagram: false,
      apkIpa: true
    },
    suggestedPentestTypes: [
      "Mobile App Security Testing",
      "API Security Testing",
      "Network VA",
      "Authentication/Authorization Testing",
      "Integration Security Review"
    ],
    readiness: {
      score: 74,
      status: "Partially Ready",
      checks: [
        {
          key: "description",
          label: "Application description provided",
          passed: true,
          weight: 12
        },
        { key: "url", label: "Application URL provided", passed: false, weight: 12 },
        { key: "serverIp", label: "Server IP provided", passed: true, weight: 14 },
        { key: "dbInfo", label: "DB info provided", passed: true, weight: 12 },
        { key: "testUsers", label: "Test users provided", passed: true, weight: 12 },
        {
          key: "documents",
          label: "Network and data flow documents provided",
          passed: false,
          weight: 14
        },
        {
          key: "platform",
          label: "Platform or technology stack provided",
          passed: true,
          weight: 12
        },
        {
          key: "integrations",
          label: "Integration info provided",
          passed: true,
          weight: 12
        }
      ]
    },
    missingItems: [
      {
        sheet: "Web App",
        label: "Network diagram",
        reason: "Needed to verify host exposure and connectivity"
      },
      {
        sheet: "Derived",
        label: "Application URL provided",
        reason: "Required for pentest readiness scoring"
      },
      {
        sheet: "Derived",
        label: "Network and data flow documents provided",
        reason: "Required for pentest readiness scoring"
      }
    ],
    sheets: {
      general: [
        {
          id: "sample-mobile-general-name",
          sheet: "General Information",
          label: "Application Name",
          information: "Mobile Wallet Platform",
          required: true,
          missing: false
        }
      ],
      web: [],
      mobile: [
        {
          id: "sample-mobile-platform",
          sheet: "Mobile App",
          label: "Mobile Platform",
          environment: "UAT",
          information: "Android and iOS",
          required: true,
          missing: false
        },
        {
          id: "sample-mobile-apk",
          sheet: "Mobile App",
          label: "APK/IPA Details",
          environment: "UAT",
          information: "APK and IPA uploaded to secure share",
          required: true,
          missing: false
        }
      ]
    }
  },
  {
    id: "sample-hr-portal",
    sourceFileName: "HR_Portal_Checklist.xlsx",
    uploadedAt: "2026-05-24T09:15:00.000Z",
    applicationName: "Internal HR Service Portal",
    description:
      "Internal employee portal for HR requests, document workflow, and employee profile updates.",
    businessOwner: "Human Resources",
    department: "Corporate Services",
    appType: "Web",
    environments: ["Test"],
    exposure: "Internal only",
    applicationUrl: "http://hrportal.uat.local",
    appServerIp: "",
    webServerIp: "10.18.3.55",
    dbServerIp: "",
    dbType: "",
    dbVersion: "",
    osVersion: "Ubuntu 22.04",
    platform: "PHP Laravel, Apache",
    technologyStack: ["PHP Laravel", "Apache", "MySQL"],
    integrations: ["AD", "Email"],
    testUsers: "",
    documents: {
      dataFlowDiagram: false,
      networkDiagram: true,
      apkIpa: false
    },
    suggestedPentestTypes: [
      "Web Application VAPT",
      "Network VA",
      "Configuration Review",
      "Integration Security Review"
    ],
    readiness: {
      score: 62,
      status: "Partially Ready",
      checks: [
        {
          key: "description",
          label: "Application description provided",
          passed: true,
          weight: 12
        },
        { key: "url", label: "Application URL provided", passed: true, weight: 12 },
        { key: "serverIp", label: "Server IP provided", passed: true, weight: 14 },
        { key: "dbInfo", label: "DB info provided", passed: false, weight: 12 },
        { key: "testUsers", label: "Test users provided", passed: false, weight: 12 },
        {
          key: "documents",
          label: "Network and data flow documents provided",
          passed: false,
          weight: 14
        },
        {
          key: "platform",
          label: "Platform or technology stack provided",
          passed: true,
          weight: 12
        },
        {
          key: "integrations",
          label: "Integration info provided",
          passed: true,
          weight: 12
        }
      ]
    },
    missingItems: [
      {
        sheet: "Web App",
        label: "DB details",
        reason: "Needed for data layer and configuration review scope"
      },
      {
        sheet: "Web App",
        label: "Test users",
        reason: "Needed for authenticated testing"
      },
      {
        sheet: "Web App",
        label: "Data flow diagram",
        reason: "Needed to map data movement and trust boundaries"
      }
    ],
    sheets: {
      general: [
        {
          id: "sample-hr-general-name",
          sheet: "General Information",
          label: "Application Name",
          information: "Internal HR Service Portal",
          required: true,
          missing: false
        }
      ],
      web: [
        {
          id: "sample-hr-web-users",
          sheet: "Web App",
          label: "Test users",
          environment: "Test",
          information: "",
          remarks: "",
          required: true,
          missing: true
        }
      ],
      mobile: []
    }
  }
];
