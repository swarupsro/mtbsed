"use client";

import { useMemo, useState } from "react";
import { DatabaseBackup, FileSpreadsheet, UploadCloud } from "lucide-react";
import type { UploadResult } from "@/types/application";

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const ALLOWED_EXTENSIONS = /\.(xlsx|xls|xlsm)$/i;

export function UploadPanel() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<UploadResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const invalidFiles = useMemo(
    () =>
      files.filter(
        (file) => !ALLOWED_EXTENSIONS.test(file.name) || file.size > MAX_FILE_SIZE
      ),
    [files]
  );

  async function handleUpload() {
    setError(null);
    setResult(null);

    if (files.length === 0) {
      setError("Select at least one Excel checklist.");
      return;
    }

    if (invalidFiles.length > 0) {
      setError("Remove invalid files before uploading.");
      return;
    }

    const formData = new FormData();
    files.forEach((file) => formData.append("files", file));
    setBusy(true);

    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData
      });
      const payload = (await response.json()) as UploadResult;

      if (!response.ok) {
        throw new Error(payload.errors?.[0]?.message || "Upload failed");
      }

      setResult(payload);
      setFiles([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  async function loadSampleData() {
    setBusy(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/sample", { method: "POST" });
      const payload = (await response.json()) as UploadResult;
      if (!response.ok) {
        throw new Error(payload.errors?.[0]?.message || "Unable to load starter data");
      }

      setResult(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load starter data");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
      <section className="overflow-hidden rounded-md border border-brand-line bg-white shadow-panel">
        <div className="flex items-center justify-between border-b border-brand-line bg-slate-50 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-brand-ink">Checklist Intake</h2>
            <p className="mt-1 text-xs font-medium text-slate-500">
              Excel workbook import
            </p>
          </div>
          <span className="rounded bg-white px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-brand-line">
            Max 15 MB
          </span>
        </div>
        <label
          htmlFor="checklist-files"
          className="m-5 flex min-h-72 cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-slate-300 bg-white px-6 py-10 text-center transition hover:border-brand-red hover:bg-red-50/40"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-md bg-red-50 text-brand-red ring-1 ring-red-100">
            <UploadCloud className="h-7 w-7" aria-hidden />
          </span>
          <span className="mt-4 text-base font-semibold text-brand-ink">
            Upload Excel checklists
          </span>
          <span className="mt-2 text-sm text-slate-500">
            XLS, XLSX, or XLSM files up to 15 MB each
          </span>
          <input
            id="checklist-files"
            type="file"
            multiple
            accept=".xlsx,.xls,.xlsm"
            className="sr-only"
            onChange={(event) =>
              setFiles(Array.from(event.target.files || []))
            }
          />
        </label>

        {files.length > 0 ? (
          <div className="mx-5 mb-5 space-y-2">
            {files.map((file) => {
              const invalid =
                !ALLOWED_EXTENSIONS.test(file.name) || file.size > MAX_FILE_SIZE;
              return (
                <div
                  key={`${file.name}-${file.size}`}
                  className="flex items-center justify-between rounded-md border border-brand-line px-3 py-2 text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4 shrink-0 text-brand-red" />
                    <span className="truncate font-medium text-brand-ink">
                      {file.name}
                    </span>
                  </span>
                  <span className={invalid ? "font-semibold text-brand-red" : "text-slate-500"}>
                    {formatBytes(file.size)}
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}

        {error ? (
          <div className="mx-5 mb-5 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3 border-t border-brand-line bg-slate-50 px-5 py-4">
          <button
            type="button"
            onClick={handleUpload}
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-brand-red px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-redDark hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          >
            <UploadCloud className="h-4 w-4" aria-hidden />
            {busy ? "Processing..." : "Import Checklist"}
          </button>
          <button
            type="button"
            onClick={loadSampleData}
            disabled={busy}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-brand-line bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-brand-red hover:text-brand-red disabled:cursor-not-allowed disabled:opacity-60"
          >
            <DatabaseBackup className="h-4 w-4" aria-hidden />
            Load Starter Data
          </button>
        </div>
      </section>

      <aside className="space-y-5">
        <section className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
          <h2 className="text-sm font-semibold text-brand-ink">Validation</h2>
          <div className="mt-4 space-y-3 text-sm text-slate-600">
            <div className="flex items-center justify-between border-b border-brand-line pb-3">
              <span>Selected files</span>
              <strong className="text-brand-ink">{files.length}</strong>
            </div>
            <div className="flex items-center justify-between border-b border-brand-line pb-3">
              <span>Invalid files</span>
              <strong className={invalidFiles.length ? "text-brand-red" : "text-brand-ink"}>
                {invalidFiles.length}
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <span>Maximum file size</span>
              <strong className="text-brand-ink">15 MB</strong>
            </div>
          </div>
        </section>

        {result ? (
          <section className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
            <h2 className="text-sm font-semibold text-brand-ink">Import Result</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Applications imported</span>
                <strong className="text-emerald-700">{result.created.length}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Files rejected</span>
                <strong className="text-brand-red">{result.errors.length}</strong>
              </div>
            </div>
            {result.created.length > 0 ? (
              <div className="mt-4 space-y-2">
                {result.created.map((app) => (
                  <div key={app.id} className="rounded-md bg-slate-50 px-3 py-2 text-sm">
                    <p className="font-semibold text-brand-ink">{app.applicationName}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {app.missingItems.length} missing items - {app.readiness.status}
                    </p>
                  </div>
                ))}
              </div>
            ) : null}
            {result.errors.length > 0 ? (
              <div className="mt-4 space-y-2">
                {result.errors.map((item) => (
                  <div
                    key={item.fileName}
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
                  >
                    <strong>{item.fileName}</strong>: {item.message}
                  </div>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}
      </aside>
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) {
    return "0 B";
  }

  const units = ["B", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 1)} ${
    units[index]
  }`;
}
