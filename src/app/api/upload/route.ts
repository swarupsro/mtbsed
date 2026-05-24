import path from "path";
import { NextResponse } from "next/server";
import { parseChecklistWorkbook } from "@/lib/parser";
import { addApplications } from "@/lib/storage";
import type { UploadResult } from "@/types/application";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set([".xlsx", ".xls", ".xlsm"]);
const ALLOWED_MIME_TYPES = new Set([
  "",
  "application/octet-stream",
  "application/vnd.ms-excel",
  "application/vnd.ms-excel.sheet.macroEnabled.12",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
]);

export async function POST(request: Request) {
  const formData = await request.formData();
  const files = formData
    .getAll("files")
    .filter((value): value is File => value instanceof File);

  if (files.length === 0) {
    return NextResponse.json<UploadResult>(
      {
        created: [],
        errors: [{ fileName: "upload", message: "No Excel files were provided" }]
      },
      { status: 400 }
    );
  }

  const result: UploadResult = { created: [], errors: [] };

  for (const file of files) {
    try {
      validateExcelFile(file);
      const buffer = Buffer.from(await file.arrayBuffer());
      const application = parseChecklistWorkbook(buffer, file.name);
      const parsedRows =
        application.sheets.general.length +
        application.sheets.web.length +
        application.sheets.mobile.length;

      if (parsedRows === 0) {
        throw new Error(
          "No supported checklist rows were found in General Information, Web App, or Mobile App sheets"
        );
      }

      result.created.push(application);
    } catch (error) {
      result.errors.push({
        fileName: file.name,
        message:
          error instanceof Error ? error.message : "Unable to parse Excel checklist"
      });
    }
  }

  if (result.created.length > 0) {
    await addApplications(result.created);
  }

  return NextResponse.json(result, {
    status: result.created.length > 0 ? 200 : 400
  });
}

function validateExcelFile(file: File) {
  const extension = path.extname(file.name).toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(extension)) {
    throw new Error("Only XLS, XLSX, and XLSM checklist files are allowed");
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Uploaded file type is not an Excel workbook");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File exceeds the 15 MB upload limit");
  }
}
