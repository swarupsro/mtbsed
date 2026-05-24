"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Database,
  FileDown,
  Globe2,
  Laptop,
  Server,
  ShieldCheck,
  Smartphone,
  Target,
  UploadCloud
} from "lucide-react";
import { buildDashboardSummary } from "@/lib/analytics";
import { useApplications } from "@/hooks/useApplications";
import { PageHeader } from "@/components/layout/PageHeader";
import { StatCard } from "@/components/dashboard/StatCard";
import { BarChartPanel, DonutChartPanel } from "@/components/dashboard/ChartPanel";
import { ApplicationTable } from "@/components/applications/ApplicationTable";

export function DashboardClient() {
  const { applications, loading, error } = useApplications();
  const summary = buildDashboardSummary(applications);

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
      <PageHeader eyebrow="Application Security" title="Security Scope Dashboard" />

      <section className="mb-5 overflow-hidden rounded-md border border-slate-800 bg-brand-ink text-white shadow-panel">
        <div className="grid gap-5 p-5 xl:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-brand-red px-2.5 py-1 text-xs font-semibold">
                Live Scope
              </span>
              <span className="rounded border border-white/15 px-2.5 py-1 text-xs font-semibold text-white/70">
                {summary.totalApplications} applications
              </span>
            </div>
            <h2 className="mt-4 max-w-3xl text-2xl font-semibold leading-tight">
              Consolidated VAPT readiness, exposure, and infrastructure scope.
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <Signal label="Ready score" value={`${summary.averageReadiness}%`} />
              <Signal label="Internet-facing" value={summary.internetFacing} />
              <Signal label="Open gaps" value={summary.missingItems} />
            </div>
          </div>

          <div className="flex flex-col justify-between gap-4 rounded-md border border-white/10 bg-white/[0.06] p-4">
            <div>
              <p className="text-sm font-semibold">Current intake status</p>
              <p className="mt-2 text-sm leading-6 text-white/65">
                Imported application scope is available for security review and reporting.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/upload"
                className="inline-flex h-10 items-center gap-2 rounded-md bg-white px-3 text-sm font-semibold text-brand-ink hover:bg-slate-100"
              >
                <UploadCloud className="h-4 w-4" aria-hidden />
                Upload
              </Link>
              <Link
                href="/reports"
                className="inline-flex h-10 items-center gap-2 rounded-md border border-white/15 px-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                <FileDown className="h-4 w-4" aria-hidden />
                Reports
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total applications"
          value={summary.totalApplications}
          icon={Target}
          tone="red"
          detail={`${summary.webApplications} web, ${summary.mobileApplications} mobile, ${summary.hybridApplications} hybrid`}
        />
        <StatCard
          label="Internet-facing"
          value={summary.internetFacing}
          icon={Globe2}
          tone="dark"
          detail={`${summary.internalOnly} internal-only applications`}
        />
        <StatCard
          label="Production/Live scope"
          value={summary.productionScope}
          icon={Server}
          tone="blue"
          detail={`${summary.testScope} UAT/Test scoped applications`}
        />
        <StatCard
          label="Average readiness"
          value={`${summary.averageReadiness}%`}
          icon={ShieldCheck}
          tone={summary.averageReadiness >= 80 ? "green" : "amber"}
          detail={`${summary.missingItems} missing checklist items`}
        />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <DonutChartPanel title="Environment Distribution" data={summary.environmentDistribution} />
        <DonutChartPanel title="Exposure Type" data={summary.exposureDistribution} />
        <DonutChartPanel title="Pentest Readiness" data={summary.readinessDistribution} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <BarChartPanel title="Platform / Technology" data={summary.platformDistribution} />
        <BarChartPanel title="DB Type" data={summary.dbDistribution} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
          <h2 className="text-sm font-semibold text-brand-ink">Integration Summary</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {summary.integrationDistribution.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-md border border-brand-line bg-slate-50 px-3 py-2"
              >
                <span className="text-sm font-medium text-slate-700">{item.name}</span>
                <span className="text-sm font-semibold text-brand-red">{item.value}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
          <h2 className="text-sm font-semibold text-brand-ink">Scope Signals</h2>
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between border-b border-brand-line pb-3">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <Laptop className="h-4 w-4 text-brand-red" />
                Web apps
              </span>
              <strong>{summary.webApplications}</strong>
            </div>
            <div className="flex items-center justify-between border-b border-brand-line pb-3">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <Smartphone className="h-4 w-4 text-brand-red" />
                Mobile apps
              </span>
              <strong>{summary.mobileApplications}</strong>
            </div>
            <div className="flex items-center justify-between border-b border-brand-line pb-3">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <Database className="h-4 w-4 text-brand-red" />
                DB entries
              </span>
              <strong>
                {applications.filter((app) => app.dbType || app.dbServerIp).length}
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm text-slate-600">
                <AlertTriangle className="h-4 w-4 text-brand-red" />
                Missing information
              </span>
              <strong>{summary.missingItems}</strong>
            </div>
          </div>
        </section>
      </div>

      <section className="mt-5 rounded-md border border-brand-line bg-white shadow-panel">
        <div className="border-b border-brand-line p-4">
          <h2 className="text-sm font-semibold text-brand-ink">Server/IP Inventory</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-brand-line text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Application</th>
                <th className="px-4 py-3">App Server</th>
                <th className="px-4 py-3">Web Server</th>
                <th className="px-4 py-3">DB Server</th>
                <th className="px-4 py-3">OS</th>
                <th className="px-4 py-3">Exposure</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {applications.map((app) => (
                <tr key={app.id}>
                  <td className="px-4 py-3 font-medium text-brand-ink">
                    {app.applicationName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {app.appServerIp || "Missing"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {app.webServerIp || "Missing"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {app.dbServerIp || "Missing"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {app.osVersion || "Missing"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{app.exposure}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="mt-5">
        <ApplicationTable applications={applications} />
      </div>
    </>
  );
}

function Signal({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.06] px-4 py-3">
      <p className="text-xs font-semibold uppercase text-white/55">{label}</p>
      <p className="mt-2 text-2xl font-semibold leading-none text-white">{value}</p>
    </div>
  );
}
