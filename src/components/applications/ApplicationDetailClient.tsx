"use client";

import Link from "next/link";
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react";
import { useApplications } from "@/hooks/useApplications";
import { PageHeader } from "@/components/layout/PageHeader";
import { ReadinessBadge } from "@/components/applications/ReadinessBadge";

export function ApplicationDetailClient({ id }: { id: string }) {
  const { applications, loading, error } = useApplications();
  const application = applications.find((app) => app.id === id);

  if (loading) {
    return <div className="rounded-md border border-brand-line bg-white p-6">Loading...</div>;
  }

  if (error || !application) {
    return (
      <div className="rounded-md border border-brand-line bg-white p-6 text-sm text-slate-600">
        {error || "Application not found."}
      </div>
    );
  }

  const checklist = [
    ...application.sheets.general,
    ...application.sheets.web,
    ...application.sheets.mobile
  ];

  return (
    <>
      <PageHeader
        eyebrow="Application"
        title={application.applicationName}
        actions={
          <Link
            href="/applications"
            className="inline-flex h-10 items-center gap-2 rounded-md border border-brand-line bg-white px-3 text-sm font-semibold text-slate-700 hover:border-brand-red hover:text-brand-red"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back
          </Link>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
          <div className="flex flex-wrap items-center gap-3">
            <ReadinessBadge
              status={application.readiness.status}
              score={application.readiness.score}
            />
            <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {application.appType}
            </span>
            <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
              {application.exposure}
            </span>
          </div>

          <p className="mt-5 text-sm leading-6 text-slate-600">
            {application.description || "No description captured."}
          </p>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {[
              ["Application URL", application.applicationUrl],
              ["Environment", application.environments.join(", ")],
              ["App Server IP", application.appServerIp],
              ["Web Server IP", application.webServerIp],
              ["DB Server IP", application.dbServerIp],
              ["DB Type/Version", [application.dbType, application.dbVersion].filter(Boolean).join(" ")],
              ["OS Version", application.osVersion],
              ["Platform", application.platform]
            ].map(([label, value]) => (
              <div key={label} className="border-b border-brand-line pb-3">
                <p className="text-xs font-semibold uppercase text-slate-500">
                  {label}
                </p>
                <p className="mt-1 text-sm font-medium text-brand-ink">
                  {value || "Missing"}
                </p>
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-5">
          <section className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
            <h2 className="text-sm font-semibold text-brand-ink">Readiness Checks</h2>
            <div className="mt-4 space-y-3">
              {application.readiness.checks.map((check) => (
                <div key={check.key} className="flex gap-3 text-sm">
                  {check.passed ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" />
                  )}
                  <span className="text-slate-700">{check.label}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
            <h2 className="text-sm font-semibold text-brand-ink">Suggested Testing</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {application.suggestedPentestTypes.map((type) => (
                <span
                  key={type}
                  className="rounded border border-brand-line bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                >
                  {type}
                </span>
              ))}
            </div>
          </section>
        </aside>
      </div>

      <section className="mt-5 rounded-md border border-brand-line bg-white shadow-panel">
        <div className="border-b border-brand-line p-4">
          <h2 className="text-sm font-semibold text-brand-ink">Parsed Checklist</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-brand-line text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Sheet</th>
                <th className="px-4 py-3">Item</th>
                <th className="px-4 py-3">Environment</th>
                <th className="px-4 py-3">Information</th>
                <th className="px-4 py-3">Remarks</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {checklist.map((item) => (
                <tr key={item.id} className={item.missing ? "bg-red-50/40" : ""}>
                  <td className="px-4 py-3 text-slate-600">{item.sheet}</td>
                  <td className="px-4 py-3 font-medium text-brand-ink">{item.label}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {item.environment || "-"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {item.information || "-"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.remarks || "-"}</td>
                  <td className="px-4 py-3 text-sm">
                    {item.missing ? (
                      <span className="font-semibold text-brand-red">Missing</span>
                    ) : (
                      <span className="text-emerald-700">Captured</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
