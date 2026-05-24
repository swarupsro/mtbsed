"use client";

import { useState } from "react";
import { AlertTriangle, FileDown, FileSpreadsheet, Map } from "lucide-react";
import Link from "next/link";
import { buildDashboardSummary } from "@/lib/analytics";
import { downloadFromApi } from "@/lib/export";
import { useApplications } from "@/hooks/useApplications";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";

export function ReportsClient() {
  const { applications, loading, error } = useApplications();
  const [exporting, setExporting] = useState<string | null>(null);
  const summary = buildDashboardSummary(applications);

  async function runExport(url: string, fileName: string, key: string) {
    setExporting(key);
    try {
      await downloadFromApi(url, fileName);
    } finally {
      setExporting(null);
    }
  }

  if (loading) {
    return <div className="rounded-md border border-brand-line bg-white p-6">Loading...</div>;
  }

  if (error) {
    return (
      <div className="rounded-md border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    );
  }

  return (
    <>
      <PageHeader eyebrow="Exports" title="Reports" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Applications"
          value={summary.totalApplications}
          icon={FileSpreadsheet}
          tone="red"
        />
        <StatCard
          label="Readiness"
          value={`${summary.averageReadiness}%`}
          icon={FileDown}
          tone={summary.averageReadiness >= 80 ? "green" : "amber"}
        />
        <StatCard
          label="Missing items"
          value={summary.missingItems}
          icon={AlertTriangle}
          tone="dark"
        />
        <StatCard
          label="Pentest maps"
          value={applications.length}
          icon={Map}
          tone="blue"
        />
      </div>

      <section className="mt-5 rounded-md border border-brand-line bg-white p-5 shadow-panel">
        <h2 className="text-sm font-semibold text-brand-ink">Export Center</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <button
            type="button"
            onClick={() =>
              runExport(
                "/api/export/consolidated",
                "security-scope-mapper-consolidated-data.xlsx",
                "consolidated"
              )
            }
            disabled={Boolean(exporting)}
            className="flex min-h-36 flex-col items-start justify-between rounded-md border border-brand-line bg-slate-50 p-4 text-left transition hover:border-brand-red hover:bg-red-50/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FileSpreadsheet className="h-6 w-6 text-brand-red" aria-hidden />
            <span>
              <span className="block font-semibold text-brand-ink">
                Consolidated Excel
              </span>
              <span className="mt-1 block text-sm text-slate-500">
                Application scope, servers, DB, integrations, and readiness.
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              runExport(
                "/api/export/missing",
                "security-scope-mapper-missing-information.xlsx",
                "missing"
              )
            }
            disabled={Boolean(exporting)}
            className="flex min-h-36 flex-col items-start justify-between rounded-md border border-brand-line bg-slate-50 p-4 text-left transition hover:border-brand-red hover:bg-red-50/40 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <AlertTriangle className="h-6 w-6 text-brand-red" aria-hidden />
            <span>
              <span className="block font-semibold text-brand-ink">
                Missing Information
              </span>
              <span className="mt-1 block text-sm text-slate-500">
                Checklist gaps grouped by application and sheet.
              </span>
            </span>
          </button>

          <Link
            href="/pentest-map"
            className="flex min-h-36 flex-col items-start justify-between rounded-md border border-brand-line bg-slate-50 p-4 text-left transition hover:border-brand-red hover:bg-red-50/40"
          >
            <Map className="h-6 w-6 text-brand-red" aria-hidden />
            <span>
              <span className="block font-semibold text-brand-ink">
                Pentest Map PDF
              </span>
              <span className="mt-1 block text-sm text-slate-500">
                Select an application and export the printable map.
              </span>
            </span>
          </Link>
        </div>
      </section>
    </>
  );
}
