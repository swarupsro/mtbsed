import { NextResponse } from "next/server";
import { sampleApplications } from "@/lib/sample-data";
import { replaceWithSample } from "@/lib/storage";
import type { UploadResult } from "@/types/application";

export const runtime = "nodejs";

export async function POST() {
  const now = new Date().toISOString();
  const created = sampleApplications.map((application) => ({
    ...application,
    uploadedAt: now
  }));

  await replaceWithSample(created);

  return NextResponse.json<UploadResult>({
    created,
    errors: []
  });
}
