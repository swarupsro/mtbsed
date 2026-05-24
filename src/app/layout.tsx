import type { Metadata } from "next";
import "@/app/globals.css";
import { AppShell } from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "mtbsed | MTB Security Engineering Department",
  description:
    "VAPT checklist consolidation, readiness scoring, and pentest map generation for Mutual Trust Bank Security Engineering Department."
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
