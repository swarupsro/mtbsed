"use client";

import Link from "next/link";
import { UploadCloud } from "lucide-react";
import { useApplications } from "@/hooks/useApplications";
import { ApplicationTable } from "@/components/applications/ApplicationTable";
import { PageHeader } from "@/components/layout/PageHeader";

export function ApplicationsPageClient() {
  const { applications, loading, error } = useApplications();

  if (loading) {
    return <div className="rounded-md border border-mtb-line bg-white p-6">Loading...</div>;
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
      <PageHeader
        eyebrow="Inventory"
        title="Applications"
        actions={
          <Link
            href="/upload"
            className="inline-flex h-10 items-center gap-2 rounded-md bg-mtb-red px-4 text-sm font-semibold text-white hover:bg-mtb-redDark"
          >
            <UploadCloud className="h-4 w-4" aria-hidden />
            Upload
          </Link>
        }
      />
      <ApplicationTable applications={applications} />
    </>
  );
}
