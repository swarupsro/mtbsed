import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = "red",
  detail
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  tone?: "red" | "dark" | "green" | "amber" | "blue";
  detail?: string;
}) {
  const tones = {
    red: "bg-brand-red text-white",
    dark: "bg-brand-ink text-white",
    green: "bg-emerald-600 text-white",
    amber: "bg-amber-500 text-brand-ink",
    blue: "bg-sky-600 text-white"
  };

  return (
    <div className="rounded-md border border-brand-line bg-white p-5 shadow-panel">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold text-brand-ink">{value}</p>
        </div>
        <div className={cn("flex h-11 w-11 items-center justify-center rounded-md", tones[tone])}>
          <Icon className="h-5 w-5" aria-hidden />
        </div>
      </div>
      {detail ? <p className="mt-3 text-sm text-slate-500">{detail}</p> : null}
    </div>
  );
}
