import { promises as fs } from "fs";
import os from "os";
import path from "path";
import type { ApplicationRecord } from "@/types/application";

const BUNDLED_DB_PATH = path.join(process.cwd(), "data", "applications.json");
const DATA_DIR =
  process.env.VERCEL === "1"
    ? path.join(os.tmpdir(), "security-scope-mapper")
    : path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "applications.json");

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

export async function getApplications(): Promise<ApplicationRecord[]> {
  try {
    const content = await fs.readFile(DB_PATH, "utf8");
    const parsed = JSON.parse(content) as ApplicationRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return readBundledApplications();
    }

    throw error;
  }
}

export async function getApplicationById(
  id: string
): Promise<ApplicationRecord | undefined> {
  const applications = await getApplications();
  return applications.find((application) => application.id === id);
}

export async function saveApplications(applications: ApplicationRecord[]) {
  await ensureDataDir();
  const tmpPath = `${DB_PATH}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(applications, null, 2), "utf8");
  await fs.rename(tmpPath, DB_PATH);
}

export async function addApplications(
  newApplications: ApplicationRecord[]
): Promise<ApplicationRecord[]> {
  const existing = await getApplications();
  const applications = [...newApplications, ...existing];
  await saveApplications(applications);
  return applications;
}

export async function replaceWithSample(
  sampleApplications: ApplicationRecord[]
): Promise<ApplicationRecord[]> {
  await saveApplications(sampleApplications);
  return sampleApplications;
}

async function readBundledApplications(): Promise<ApplicationRecord[]> {
  try {
    const content = await fs.readFile(BUNDLED_DB_PATH, "utf8");
    const parsed = JSON.parse(content) as ApplicationRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") {
      return [];
    }

    throw error;
  }
}
