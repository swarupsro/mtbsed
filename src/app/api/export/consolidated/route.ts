import * as XLSX from "xlsx";
import { flattenApplicationsForExport } from "@/lib/analytics";
import { getApplications } from "@/lib/storage";
import { safeExcelCell } from "@/lib/text";

export const runtime = "nodejs";

export async function GET() {
  const applications = await getApplications();
  const rows = sanitizeRows(flattenApplicationsForExport(applications));
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Consolidated Scope");

  const buffer = XLSX.write(workbook, {
    bookType: "xlsx",
    type: "buffer"
  }) as Buffer;

  const body = new ArrayBuffer(buffer.byteLength);
  new Uint8Array(body).set(buffer);

  return new Response(body, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="security-scope-mapper-consolidated-data.xlsx"'
    }
  });
}

function sanitizeRows(rows: Array<Record<string, unknown>>) {
  return rows.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([key, value]) => [safeExcelCell(key), safeExcelCell(value)])
    )
  );
}
