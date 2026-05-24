import type { ReadinessStatus } from "@/types/application";
import { cn } from "@/lib/utils";

export function ReadinessBadge({
  status,
  score
}: {
  status: ReadinessStatus;
  score: number;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded px-2.5 py-1 text-xs font-semibold",
        status === "Ready" && "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
        status === "Partially Ready" &&
          "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
        status === "Not Ready" && "bg-red-50 text-red-700 ring-1 ring-red-200"
      )}
    >
      {status} - {score}%
    </span>
  );
}
