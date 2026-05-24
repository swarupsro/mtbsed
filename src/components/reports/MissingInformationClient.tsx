"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useApplications } from "@/hooks/useApplications";
import { PageHeader } from "@/components/layout/PageHeader";
import { ReadinessBadge } from "@/components/applications/ReadinessBadge";

export function MissingInformationClient() {
  const { applications, loading, error } = useApplications();
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return applications
      .flatMap((app) =>
        app.missingItems.map((item) => ({
          app,
          item
        }))
      )
      .filter(({ app, item }) => {
        if (!normalizedQuery) {
          return true;
        }

        return [
          app.applicationName,
          app.appType,
          app.environments.join(" "),
          item.sheet,
          item.label,
          item.reason
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);
      });
  }, [applications, query]);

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
      <PageHeader eyebrow="Checklist Gaps" title="Missing Information" />

      <section className="rounded-md border border-brand-line bg-white shadow-panel">
        <div className="flex flex-col gap-3 border-b border-brand-line p-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-brand-ink">Open Items</h2>
            <p className="mt-1 text-sm text-slate-500">
              {rows.length} missing entries across {applications.length} applications
            </p>
          </div>
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search missing items"
              className="h-10 w-full rounded-md border border-brand-line pl-9 pr-3 text-sm outline-none focus:border-brand-red focus:ring-2 focus:ring-brand-red/15"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-brand-line text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Application</th>
                <th className="px-4 py-3">Sheet</th>
                <th className="px-4 py-3">Missing Item</th>
                <th className="px-4 py-3">Reason</th>
                <th className="px-4 py-3">Readiness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-line">
              {rows.map(({ app, item }) => (
                <tr key={`${app.id}-${item.sheet}-${item.label}-${item.reason}`}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-brand-ink">{app.applicationName}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {app.appType} - {app.environments.join(", ")}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{item.sheet}</td>
                  <td className="px-4 py-3 font-medium text-brand-red">{item.label}</td>
                  <td className="px-4 py-3 text-slate-600">{item.reason}</td>
                  <td className="px-4 py-3">
                    <ReadinessBadge
                      status={app.readiness.status}
                      score={app.readiness.score}
                    />
                  </td>
                </tr>
              ))}
              {rows.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-sm text-slate-500" colSpan={5}>
                    No missing information matches the current search.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
