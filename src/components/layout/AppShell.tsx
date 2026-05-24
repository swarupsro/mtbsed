"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardCheck,
  FileDown,
  LockKeyhole,
  LayoutDashboard,
  ListChecks,
  Map,
  ShieldCheck,
  UploadCloud
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/upload", label: "Upload Checklist", icon: UploadCloud },
  { href: "/applications", label: "Applications", icon: ListChecks },
  { href: "/pentest-map", label: "Pentest Map", icon: Map },
  { href: "/missing-information", label: "Missing Information", icon: ClipboardCheck },
  { href: "/reports", label: "Reports", icon: FileDown }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#f4f6f8] text-brand-ink">
      <aside className="no-print fixed inset-y-0 left-0 hidden w-72 border-r border-slate-800 bg-brand-ink text-white lg:block">
        <div className="flex h-full flex-col">
          <div className="border-b border-white/10 px-6 py-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-md bg-brand-red shadow-lg shadow-brand-red/25">
                <ShieldCheck className="h-6 w-6" aria-hidden />
              </div>
              <div>
                <p className="text-base font-semibold leading-tight">Security Scope</p>
                <p className="text-xs uppercase text-white/60">
                  Engineering Console
                </p>
              </div>
            </div>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white",
                    active && "bg-white/10 text-white"
                  )}
                >
                  <span
                    className={cn(
                      "absolute left-0 h-5 w-1 rounded-r bg-transparent",
                      active && "bg-brand-red"
                    )}
                  />
                  <Icon className="h-4 w-4" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/10 px-6 py-5">
            <div className="rounded-md border border-white/10 bg-white/[0.06] p-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <LockKeyhole className="h-4 w-4 text-brand-red" aria-hidden />
                Access Control
              </div>
              <p className="mt-2 text-xs leading-5 text-white/55">
                Microsoft Entra ID integration hook is reserved for production.
              </p>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="no-print sticky top-0 z-20 border-b border-brand-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-red text-white">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <p className="font-semibold">Security Scope</p>
              <p className="text-xs text-slate-500">Engineering Console</p>
            </div>
          </div>
          <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-md border border-brand-line bg-white px-3 py-2 text-xs font-medium text-slate-600",
                    active && "border-brand-red bg-brand-red text-white"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
