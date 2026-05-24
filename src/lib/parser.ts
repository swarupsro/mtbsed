import * as XLSX from "xlsx";
import type {
  ApplicationRecord,
  ChecklistItem,
  ChecklistSheet,
  ExposureType,
  MissingItem,
  RequiredDocuments
} from "@/types/application";
import { calculateReadiness, readinessMissingItems } from "@/lib/readiness";
import { inferAppType, inferSuggestedPentestTypes } from "@/lib/pentest";
import { hasValue, normalizeKey, sanitizeText, splitList, uniq } from "@/lib/text";

type Row = Record<string, unknown>;

const SHEETS: Record<string, ChecklistSheet> = {
  "general information": "General Information",
  "web app": "Web App",
  "mobile app": "Mobile App"
};

const REQUIRED_LABEL_PATTERNS: Record<ChecklistSheet, RegExp[]> = {
  "General Information": [
    /application.*name|system.*name/i,
    /description|business.*purpose/i
  ],
  "Web App": [
    /application.*url|url/i,
    /server.*ip|app.*server|web.*server/i,
    /database|\bdb\b/i,
    /test.*user|credential/i,
    /data.*flow/i,
    /network.*diagram/i
  ],
  "Mobile App": [/platform|android|ios/i, /apk|ipa|build/i]
};

const KNOWN_INTEGRATIONS = [
  "CBS",
  "MNet",
  "AD",
  "API",
  "Cards",
  "NEO",
  "LDAP",
  "SMS",
  "Email",
  "Payment Gateway",
  "NPSB",
  "BEFTN",
  "RTGS",
  "Bkash",
  "Nagad"
];

const DB_TYPES = [
  "Oracle",
  "SQL Server",
  "MSSQL",
  "MySQL",
  "PostgreSQL",
  "MariaDB",
  "MongoDB",
  "Redis",
  "DB2",
  "SQLite"
];

export function parseChecklistWorkbook(
  buffer: Buffer,
  sourceFileName: string
): ApplicationRecord {
  const workbook = XLSX.read(buffer, {
    type: "buffer",
    cellDates: false,
    cellFormula: false,
    cellHTML: false,
    cellNF: false,
    cellStyles: false
  });

  const general = parseGeneralSheet(workbook);
  const web = parseStructuredSheet(workbook, "Web App");
  const mobile = parseStructuredSheet(workbook, "Mobile App");
  const allItems = [...general, ...web, ...mobile];

  const applicationName =
    findInfo(general, [/application.*name/i, /system.*name/i, /^name$/i]) ||
    filenameToName(sourceFileName);
  const description =
    findInfo(general, [/description/i, /business.*purpose/i, /application.*details/i]) ||
    findInfo(web, [/description/i]) ||
    "";
  const businessOwner = findInfo(general, [/business.*owner/i, /owner/i]);
  const department = findInfo(general, [/department/i, /division/i]);
  const applicationUrl =
    findInfo(web, [/application.*url/i, /\burl\b/i, /domain/i]) ||
    extractUrl(allItems);
  const appServerIp = findInfo(web, [/app.*server.*ip/i, /application.*server/i]);
  const webServerIp = findInfo(web, [/web.*server.*ip/i, /web.*server/i]);
  const dbServerIp = findInfo(web, [/db.*server.*ip/i, /database.*ip/i, /\bdb ip\b/i]);
  const osVersion = findInfo(web, [/os.*version/i, /operating.*system/i]);
  const testUsers =
    findInfo(web, [/test.*user/i, /credential/i, /user.*id/i]) ||
    findInfo(mobile, [/test.*user/i, /credential/i]);
  const platform =
    findInfo(web, [/technology.*stack/i, /platform/i, /framework/i]) ||
    findInfo(mobile, [/platform/i, /android|ios/i]);
  const technologyStack = inferTechnologyStack(allItems, platform);
  const dbInfo =
    findInfo(web, [/db.*type/i, /database.*type/i, /db.*version/i, /database.*version/i]) ||
    findInfo(web, [/database/i, /\bdb\b/i]);
  const dbType = findDbType(dbInfo) || findDbType(technologyStack.join(" "));
  const dbVersion =
    findInfo(web, [/db.*version/i, /database.*version/i]) ||
    findVersion(dbInfo);
  const documents = inferDocuments(web, mobile);
  const environments = inferEnvironments(allItems);
  const exposure = inferExposure(allItems);
  const integrations = inferIntegrations(allItems);
  const appType = inferAppType(web.length > 0, mobile.length > 0, platform);

  const base: Omit<
    ApplicationRecord,
    "readiness" | "missingItems" | "suggestedPentestTypes"
  > = {
    id: crypto.randomUUID(),
    sourceFileName: sanitizeText(sourceFileName, 250),
    uploadedAt: new Date().toISOString(),
    applicationName,
    description,
    businessOwner,
    department,
    appType,
    environments,
    exposure,
    applicationUrl,
    appServerIp,
    webServerIp,
    dbServerIp,
    dbType,
    dbVersion,
    osVersion,
    platform,
    technologyStack,
    integrations,
    testUsers,
    documents,
    sheets: { general, web, mobile }
  };

  const readiness = calculateReadiness(base);
  const missingItems = [
    ...collectMissingChecklistItems(allItems),
    ...inferMissingRequiredFields(base),
    ...readinessMissingItems(readiness)
  ];

  const record: ApplicationRecord = {
    ...base,
    suggestedPentestTypes: inferSuggestedPentestTypes(base),
    readiness,
    missingItems: dedupeMissingItems(missingItems)
  };

  return record;
}

function parseGeneralSheet(workbook: XLSX.WorkBook): ChecklistItem[] {
  const sheet = getSheet(workbook, "General Information");
  if (!sheet) {
    return [];
  }

  const matrix = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    defval: "",
    header: 1,
    raw: false
  });

  const wideItems = parseWideGeneralTable(matrix);
  if (wideItems.length > 0) {
    return wideItems;
  }

  const matrixItems = matrix
    .map((row, index) => matrixRowToGeneralItem(row, index))
    .filter((item): item is ChecklistItem => Boolean(item));

  if (matrixItems.length > 0) {
    return matrixItems;
  }

  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false
  });

  const items = rows
    .map((row, index) => rowToGeneralItem(row, index))
    .filter((item): item is ChecklistItem => Boolean(item));

  return items;
}

function parseStructuredSheet(
  workbook: XLSX.WorkBook,
  sheetName: ChecklistSheet
): ChecklistItem[] {
  const sheet = getSheet(workbook, sheetName);
  if (!sheet) {
    return [];
  }

  const rows = XLSX.utils.sheet_to_json<Row>(sheet, {
    defval: "",
    raw: false
  });

  return rows
    .map((row, index) => rowToChecklistItem(row, sheetName, index))
    .filter((item): item is ChecklistItem => Boolean(item));
}

function getSheet(workbook: XLSX.WorkBook, wanted: ChecklistSheet) {
  const actualName = workbook.SheetNames.find((sheetName) => {
    const normalized = normalizeKey(sheetName);
    return SHEETS[normalized] === wanted || normalized === normalizeKey(wanted);
  });

  return actualName ? workbook.Sheets[actualName] : undefined;
}

function rowToGeneralItem(row: Row, index: number): ChecklistItem | null {
  const entries = Object.entries(row).map(([key, value]) => ({
    key: sanitizeText(key),
    value: sanitizeText(value)
  }));
  const labelEntry =
    entries.find(({ key }) => /item|field|particular|information|required/i.test(key)) ||
    entries.find(({ value }) => hasValue(value));
  const valueEntry =
    entries.find(({ key }) => /value|detail|information|description|answer/i.test(key)) ||
    entries.find((entry) => entry !== labelEntry && hasValue(entry.value));

  const label = labelEntry?.value || labelEntry?.key || "";
  const information = valueEntry?.value || "";

  if (!hasValue(label) && !hasValue(information)) {
    return null;
  }

  return makeChecklistItem(
    "General Information",
    label,
    "",
    information,
    "",
    index
  );
}

function matrixRowToGeneralItem(row: unknown[], index: number): ChecklistItem | null {
  const cells = row.map((cell) => sanitizeText(cell)).filter(Boolean);
  if (cells.length < 2) {
    return null;
  }

  if (
    index === 0 &&
    /^(field|item|items|particular|particulars|information|required)$/i.test(cells[0]) &&
    /^(value|details|detail|information|answer|remarks?)$/i.test(cells[1])
  ) {
    return null;
  }

  return makeChecklistItem(
    "General Information",
    cells[0],
    "",
    cells.slice(1).join(" "),
    "",
    index
  );
}

function parseWideGeneralTable(matrix: unknown[][]): ChecklistItem[] {
  const rows = matrix.map((row) => row.map((cell) => sanitizeText(cell)));
  const headerIndex = rows.findIndex((row) => {
    const recognized = row.filter((cell) => isGeneralHeaderCell(cell)).length;
    return recognized >= 2;
  });

  if (headerIndex < 0 || !rows[headerIndex + 1]) {
    return [];
  }

  const headers = rows[headerIndex];
  const values = rows[headerIndex + 1];

  return headers
    .map((header, index) => {
      if (!hasValue(header) || !hasValue(values[index])) {
        return null;
      }

      return makeChecklistItem(
        "General Information",
        header,
        "",
        values[index],
        "",
        index
      );
    })
    .filter((item): item is ChecklistItem => Boolean(item));
}

function isGeneralHeaderCell(value: string): boolean {
  return /application.*name|system.*name|description|business|owner|department|division|contact|criticality|data.*classification/i.test(
    value
  );
}

function rowToChecklistItem(
  row: Row,
  sheet: ChecklistSheet,
  index: number
): ChecklistItem | null {
  const normalized = new Map(
    Object.entries(row).map(([key, value]) => [normalizeKey(key), value])
  );
  const label =
    pick(normalized, ["items", "information required", "item", "requirement"]) ||
    firstMeaningfulValue(row, ["#", "environment", "information", "remarks"]);
  const environment = pick(normalized, ["environment", "env"]);
  const information = pick(normalized, ["information", "details", "value", "answer"]);
  const remarks = pick(normalized, ["remarks", "remark", "comment", "comments"]);

  if (!hasValue(label) && !hasValue(information) && !hasValue(remarks)) {
    return null;
  }

  return makeChecklistItem(sheet, label, environment, information, remarks, index);
}

function makeChecklistItem(
  sheet: ChecklistSheet,
  label: string,
  environment: string | undefined,
  information: string,
  remarks: string | undefined,
  index: number
): ChecklistItem {
  const cleanLabel = sanitizeText(label, 500);
  const cleanInfo = sanitizeText(information);
  const cleanRemarks = sanitizeText(remarks);
  const required = REQUIRED_LABEL_PATTERNS[sheet].some((pattern) =>
    pattern.test(cleanLabel)
  );

  return {
    id: `${normalizeKey(sheet)}-${index}-${normalizeKey(cleanLabel).slice(0, 24)}`,
    sheet,
    label: cleanLabel || "Unlabeled checklist row",
    environment: sanitizeText(environment, 120),
    information: cleanInfo,
    remarks: cleanRemarks,
    required,
    missing: required && !hasValue(cleanInfo) && !hasValue(cleanRemarks),
    normalizedKey: normalizeKey(cleanLabel)
  };
}

function pick(map: Map<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const value = sanitizeText(map.get(key));
    if (value) {
      return value;
    }
  }

  return "";
}

function firstMeaningfulValue(row: Row, ignoredHeaders: string[]): string {
  const ignored = new Set(ignoredHeaders.map(normalizeKey));
  const entry = Object.entries(row).find(([key, value]) => {
    return !ignored.has(normalizeKey(key)) && hasValue(value);
  });

  return sanitizeText(entry?.[1]);
}

function findInfo(items: ChecklistItem[], patterns: RegExp[]): string {
  const found = items.find((item) =>
    patterns.some((pattern) => pattern.test(item.label))
  );

  return sanitizeText(found?.information || found?.remarks);
}

function extractUrl(items: ChecklistItem[]): string {
  const joined = items
    .map((item) => `${item.information} ${item.remarks}`)
    .join(" ");
  const match = joined.match(/https?:\/\/[^\s,;]+/i);
  return sanitizeText(match?.[0]);
}

function findDbType(dbInfo: string): string {
  const normalized = normalizeKey(dbInfo);
  return (
    DB_TYPES.find((type) => normalized.includes(normalizeKey(type))) ||
    ""
  );
}

function findVersion(value: string): string {
  const match = sanitizeText(value).match(
    /\b(v(?:ersion)?\s*)?(\d+(?:\.\d+){0,3}(?:c|g)?)\b/i
  );
  return sanitizeText(match?.[2]);
}

function inferTechnologyStack(items: ChecklistItem[], platform: string): string[] {
  const directValues = items
    .filter((item) =>
      /technology|stack|framework|language|platform|server|os/i.test(item.label)
    )
    .flatMap((item) => splitList(item.information || item.remarks));

  return uniq([...directValues, ...splitList(platform)]);
}

function inferEnvironments(items: ChecklistItem[]): string[] {
  const candidates = items.flatMap((item) => [
    item.environment,
    /environment|uat|production|live|test/i.test(item.label)
      ? `${item.information} ${item.remarks}`
      : ""
  ]);
  const text = candidates.join(" ").toLowerCase();
  const environments = [
    /prod|production|live/.test(text) ? "Production/Live" : "",
    /\buat\b|user acceptance/.test(text) ? "UAT" : "",
    /\btest\b|testing/.test(text) ? "Test" : "",
    /dev|development/.test(text) ? "Development" : "",
    /\bdr\b|disaster recovery/.test(text) ? "DR" : ""
  ];

  return uniq(environments).length > 0 ? uniq(environments) : ["Unknown"];
}

function inferExposure(items: ChecklistItem[]): ExposureType {
  const text = items
    .map((item) => `${item.label} ${item.information} ${item.remarks}`)
    .join(" ")
    .toLowerCase();
  const internet = /internet|public|external|dmz/.test(text);
  const internal = /internal|intranet|lan|private|vpn/.test(text);

  if (internet && internal) {
    return "Mixed";
  }

  if (internet) {
    return "Internet-facing";
  }

  if (internal) {
    return "Internal only";
  }

  return "Unknown";
}

function inferIntegrations(items: ChecklistItem[]): string[] {
  const text = items
    .map((item) => `${item.label} ${item.information} ${item.remarks}`)
    .join(" ");
  const normalizedText = normalizeKey(text);
  const known = KNOWN_INTEGRATIONS.filter((integration) =>
    normalizedText.includes(normalizeKey(integration))
  );
  const explicit = items
    .filter((item) => /integration|interface|dependency|api/i.test(item.label))
    .flatMap((item) => splitList(item.information || item.remarks));

  return uniq([...known, ...explicit]);
}

function inferDocuments(
  web: ChecklistItem[],
  mobile: ChecklistItem[]
): RequiredDocuments {
  const all = [...web, ...mobile];
  return {
    dataFlowDiagram: documentPresent(all, /data.*flow|dfd/i),
    networkDiagram: documentPresent(all, /network.*diagram|architecture/i),
    apkIpa: documentPresent(all, /apk|ipa|mobile.*build|binary/i)
  };
}

function documentPresent(items: ChecklistItem[], pattern: RegExp): boolean {
  return items.some((item) => {
    if (!pattern.test(`${item.label} ${item.information} ${item.remarks}`)) {
      return false;
    }

    const value = normalizeKey(`${item.information} ${item.remarks}`);
    return Boolean(value) && !/\b(no|not available|na|n a|missing|none)\b/.test(value);
  });
}

function collectMissingChecklistItems(items: ChecklistItem[]): MissingItem[] {
  return items
    .filter((item) => item.missing)
    .map((item) => ({
      sheet: item.sheet,
      label: item.label,
      reason: "Checklist row is marked required but has no information or remarks"
    }));
}

function inferMissingRequiredFields(
  app: Omit<
    ApplicationRecord,
    "readiness" | "missingItems" | "suggestedPentestTypes"
  >
): MissingItem[] {
  const items: MissingItem[] = [];

  if (!hasValue(app.description)) {
    items.push({
      sheet: "General Information",
      label: "Application description",
      reason: "Needed to understand business and security context"
    });
  }

  if (!hasValue(app.applicationUrl) && app.appType !== "Mobile") {
    items.push({
      sheet: "Web App",
      label: "Application URL",
      reason: "Needed to define web application test scope"
    });
  }

  if (!hasValue(app.appServerIp) && !hasValue(app.webServerIp)) {
    items.push({
      sheet: "Web App",
      label: "Server IP",
      reason: "Needed to define network VA and host testing scope"
    });
  }

  if (!hasValue(app.dbServerIp) && !hasValue(app.dbType)) {
    items.push({
      sheet: "Web App",
      label: "DB details",
      reason: "Needed for data layer and configuration review scope"
    });
  }

  if (!hasValue(app.testUsers)) {
    items.push({
      sheet: app.appType === "Mobile" ? "Mobile App" : "Web App",
      label: "Test users",
      reason: "Needed for authenticated testing"
    });
  }

  if (!app.documents.dataFlowDiagram) {
    items.push({
      sheet: "Web App",
      label: "Data flow diagram",
      reason: "Needed to map data movement and trust boundaries"
    });
  }

  if (!app.documents.networkDiagram) {
    items.push({
      sheet: "Web App",
      label: "Network diagram",
      reason: "Needed to verify host exposure and connectivity"
    });
  }

  if (app.appType === "Mobile" && !app.documents.apkIpa) {
    items.push({
      sheet: "Mobile App",
      label: "APK/IPA",
      reason: "Needed for mobile binary security testing"
    });
  }

  return items;
}

function dedupeMissingItems(items: MissingItem[]): MissingItem[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.sheet}:${normalizeKey(item.label)}:${normalizeKey(item.reason)}`;
    if (seen.has(key)) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

function filenameToName(fileName: string): string {
  return sanitizeText(fileName.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "), 140);
}
