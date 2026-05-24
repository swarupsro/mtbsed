"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { ApplicationRecord } from "@/types/application";
import { ReadinessBadge } from "@/components/applications/ReadinessBadge";

export function ApplicationTable({
  applications
}: {
  applications: ApplicationRecord[];
}) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [exposure, setExposure] = useState("All");

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return applications.filter((app) => {
      const searchable = [
        app.applicationName,
        app.description,
        app.appType,
        app.exposure,
        app.applicationUrl,
        app.environments.join(" "),
        app.technologyStack.join(" "),
        app.integrations.join(" ")
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!normalizedQuery || searchable.includes(normalizedQuery)) &&
        (type === "All" || app.appType === type) &&
        (exposure === "All" || app.exposure === exposure)
      );
    });
  }, [applications, exposure, query, type]);

  return (
    <section className="rounded-md border border-brand-line bg-white shadow-panel">
      <div className="flex flex-col gap-3 border-b border-brand-line p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search applications"
            className="h-10 w-full rounded-md border border-brand-line bg-white pl-9 pr-3 text-sm outline-none focus:border-brand-red focus:ring-2 focus:ring-brand-red/15"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={type}
            onChange={(event) => setType(event.target.value)}
            className="h-10 rounded-md border border-brand-line bg-white px-3 text-sm outline-none focus:border-brand-red"
          >
            <option>All</option>
            <option>Web</option>
            <option>Mobile</option>
            <option>Hybrid</option>
            <option>Unknown</option>
          </select>
          <select
            value={exposure}
            onChange={(event) => setExposure(event.target.value)}
            className="h-10 rounded-md border border-brand-line bg-white px-3 text-sm outline-none focus:border-brand-red"
          >
            <option>All</option>
            <option>Internet-facing</option>
            <option>Internal only</option>
            <option>Mixed</option>
            <option>Unknown</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-brand-line text-sm">
          <thead className="bg-slate-50">
            <tr className="text-left text-xs font-semibold uppercase text-slate-500">
              <th className="px-4 py-3">Application</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Environment</th>
              <th className="px-4 py-3">Exposure</th>
              <th className="px-4 py-3">DB</th>
              <th className="px-4 py-3">Readiness</th>
              <th className="px-4 py-3">Missing</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-line bg-white">
            {filtered.map((app) => (
              <tr key={app.id} className="hover:bg-slate-50">
                <td className="px-4 py-3">
                  <Link
                    href={`/applications/${app.id}`}
                    className="font-semibold text-brand-ink hover:text-brand-red"
                  >
                    {app.applicationName}
                  </Link>
                  <p className="mt-1 max-w-xl truncate text-xs text-slate-500">
                    {app.applicationUrl || app.sourceFileName}
                  </p>
                </td>
                <td className="px-4 py-3 text-slate-700">{app.appType}</td>
                <td className="px-4 py-3 text-slate-700">
                  {app.environments.join(", ")}
                </td>
                <td className="px-4 py-3 text-slate-700">{app.exposure}</td>
                <td className="px-4 py-3 text-slate-700">
                  {[app.dbType, app.dbVersion].filter(Boolean).join(" ") || "Missing"}
                </td>
                <td className="px-4 py-3">
                  <ReadinessBadge
                    status={app.readiness.status}
                    score={app.readiness.score}
                  />
                </td>
                <td className="px-4 py-3 font-semibold text-brand-red">
                  {app.missingItems.length}
                </td>
              </tr>
            ))}
            {filtered.length === 0 ? (
              <tr>
                <td className="px-4 py-8 text-center text-sm text-slate-500" colSpan={7}>
                  No applications match the current filters.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
}
