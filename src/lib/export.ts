import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { ApplicationRecord } from "@/types/application";

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

export async function downloadFromApi(url: string, fileName: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Export failed");
  }

  const blob = await response.blob();
  downloadBlob(blob, fileName);
}

export function exportPentestMapPdf(application: ApplicationRecord) {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const margin = 36;

  doc.setFillColor(215, 25, 32);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 70, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("MTB Security Engineering Department - Pentest Map", margin, 32);
  doc.setFontSize(12);
  doc.text(application.applicationName, margin, 54);

  doc.setTextColor(20, 23, 31);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Generated: ${new Date().toLocaleString()}`, margin, 92);

  autoTable(doc, {
    startY: 110,
    head: [["Scope Element", "Captured Value"]],
    body: [
      ["Application Description", application.description || "Missing"],
      ["Application URL", application.applicationUrl || "Missing"],
      ["Environment", application.environments.join(", ")],
      ["Application Server IP", application.appServerIp || "Missing"],
      ["Web Server IP", application.webServerIp || "Missing"],
      ["DB Server IP", application.dbServerIp || "Missing"],
      [
        "DB Type/Version",
        [application.dbType, application.dbVersion].filter(Boolean).join(" ") ||
          "Missing"
      ],
      ["OS Version", application.osVersion || "Missing"],
      ["Application Platform", application.platform || application.appType],
      ["Network Exposure", application.exposure],
      ["Integrations", application.integrations.join(", ") || "Missing"],
      ["Credentials/Test Users", application.testUsers || "Missing"],
      [
        "Required Documents",
        [
          application.documents.dataFlowDiagram ? "Data flow diagram" : "",
          application.documents.networkDiagram ? "Network diagram" : "",
          application.documents.apkIpa ? "APK/IPA" : ""
        ]
          .filter(Boolean)
          .join(", ") || "Missing"
      ],
      ["Suggested Pentest Type", application.suggestedPentestTypes.join(", ")],
      [
        "Readiness",
        `${application.readiness.status} (${application.readiness.score}%)`
      ]
    ],
    styles: { fontSize: 8, cellPadding: 6 },
    headStyles: { fillColor: [20, 23, 31] },
    alternateRowStyles: { fillColor: [246, 247, 249] },
    margin: { left: margin, right: margin }
  });

  autoTable(doc, {
    startY: (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable
      ? (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 18
      : 390,
    head: [["Missing Item", "Reason"]],
    body:
      application.missingItems.length > 0
        ? application.missingItems.map((item) => [item.label, item.reason])
        : [["None", "Checklist has the required baseline data"]],
    styles: { fontSize: 8, cellPadding: 6 },
    headStyles: { fillColor: [215, 25, 32] },
    margin: { left: margin, right: margin }
  });

  doc.save(`${application.applicationName.replace(/[^a-z0-9]+/gi, "-")}-pentest-map.pdf`);
}
