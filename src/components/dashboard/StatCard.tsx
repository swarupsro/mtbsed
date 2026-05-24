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
    red: "bg-red-50 text-brand-red ring-red-100",
    dark: "bg-slate-100 text-brand-ink ring-slate-200",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    blue: "bg-sky-50 text-sky-700 ring-sky-100"
  };
  const accents = {
    red: "bg-brand-red",
    dark: "bg-brand-ink",
    green: "bg-emerald-600",
    amber: "bg-amber-500",
    blue: "bg-sky-600"
  };

  return (
    <div className="relative overflow-hidden rounded-md border border-brand-line bg-white p-5 shadow-panel transition hover:-translate-y-0.5 hover:shadow-lg">
      <div className={cn("absolute inset-x-0 top-0 h-1", accents[tone])} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold leading-none text-brand-ink">{value}</p>
        </div>
        <div
          className={cn(
            "flex h-11 w-11 items-center justify-center rounded-md ring-1",
            tones[tone]
          )}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </div>
      </div>
      {detail ? (
        <p className="mt-4 rounded bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600">
          {detail}
        </p>
      ) : null}
    </div>
  );
}
