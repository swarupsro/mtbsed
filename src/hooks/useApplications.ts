"use client";

import { useCallback, useEffect, useState } from "react";
import type { ApplicationRecord } from "@/types/application";

export function useApplications() {
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/applications", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Unable to load applications");
      }

      const data = (await response.json()) as { applications: ApplicationRecord[] };
      setApplications(data.applications);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load applications");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { applications, loading, error, refresh };
}
