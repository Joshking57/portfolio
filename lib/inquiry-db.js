import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// ---------------------------------------------------------------------------
// Serverless-safe storage.
//
// The old version did two things at MODULE LOAD time that crash on Vercel:
//   1. `import { DatabaseSync } from "node:sqlite"` – unavailable on the
//      default Vercel Node runtime (it needs an experimental flag there).
//   2. `fs.mkdirSync(data/uploads/tmp)` – the deployment directory is
//      read-only on Vercel (EROFS).
// Either one returned a 500 for EVERY request, including validation errors,
// so the browser received HTML instead of JSON and showed "Submission failed".
//
// Everything below is lazy and failure-tolerant now. Persistence never blocks
// a delivery: if SQLite is unavailable we still record the request as JSONL
// in a writable directory (the OS temp folder on serverless platforms).
// ---------------------------------------------------------------------------

const localDataDir = path.join(process.cwd(), "data");
const tempDataDir = path.join(os.tmpdir(), "yosef-portfolio-data");

function tryMkdir(dir) {
  try {
    fs.mkdirSync(dir, { recursive: true });
    return true;
  } catch {
    return false;
  }
}

function resolveDataDir() {
  // Prefer the project folder (nice for local dev); fall back to a writable
  // temp folder on read-only serverless filesystems.
  if (tryMkdir(localDataDir)) return localDataDir;
  if (tryMkdir(tempDataDir)) return tempDataDir;
  return tempDataDir;
}

export const dataDir = resolveDataDir();
export const uploadDir = path.join(dataDir, "uploads");
export const tmpDir = path.join(uploadDir, "tmp");
tryMkdir(tmpDir);

let database;
let dbUnavailable = false;

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS inquiries (
    reference TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    services TEXT NOT NULL,
    multiple INTEGER NOT NULL DEFAULT 0,
    answers TEXT NOT NULL,
    budget TEXT NOT NULL,
    timeline TEXT NOT NULL,
    client TEXT NOT NULL,
    files TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    email_status TEXT NOT NULL DEFAULT 'pending'
  );

  CREATE TABLE IF NOT EXISTS project_requests (
    reference TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    services TEXT NOT NULL,
    description TEXT NOT NULL,
    goal TEXT NOT NULL,
    reference_link TEXT NOT NULL,
    start_date TEXT NOT NULL,
    client TEXT NOT NULL,
    telegram_status TEXT NOT NULL DEFAULT 'sent',
    telegram_message_id TEXT,
    details TEXT NOT NULL DEFAULT '{}',
    time_zone TEXT NOT NULL DEFAULT 'UTC',
    submitted_at TEXT NOT NULL DEFAULT '',
    budget TEXT NOT NULL DEFAULT '',
    deadline TEXT NOT NULL DEFAULT ''
  )
`;

async function getDb() {
  if (dbUnavailable) return null;
  if (database) return database;
  try {
    // Dynamic import: a missing/experimental builtin must never break the
    // module import of this file (which would 500 the whole API route).
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(path.join(dataDir, "inquiries.sqlite"));
    db.exec(SCHEMA);
    // Migrate databases created before the dynamic-question upgrade.
    const columns = new Set(db.prepare("PRAGMA table_info(project_requests)").all().map((c) => c.name));
    if (!columns.has("details")) db.exec("ALTER TABLE project_requests ADD COLUMN details TEXT NOT NULL DEFAULT '{}'");
    if (!columns.has("time_zone")) db.exec("ALTER TABLE project_requests ADD COLUMN time_zone TEXT NOT NULL DEFAULT 'UTC'");
    if (!columns.has("submitted_at")) db.exec("ALTER TABLE project_requests ADD COLUMN submitted_at TEXT NOT NULL DEFAULT ''");
    if (!columns.has("budget")) db.exec("ALTER TABLE project_requests ADD COLUMN budget TEXT NOT NULL DEFAULT ''");
    if (!columns.has("deadline")) db.exec("ALTER TABLE project_requests ADD COLUMN deadline TEXT NOT NULL DEFAULT ''");
    database = db;
    return db;
  } catch (error) {
    dbUnavailable = true;
    console.warn("SQLite unavailable; using JSONL fallback for records:", error?.message || error);
    return null;
  }
}

function appendFallback(file, record) {
  try {
    tryMkdir(dataDir);
    fs.appendFileSync(path.join(dataDir, file), `${JSON.stringify(record)}\n`);
  } catch (error) {
    // Last-resort logging only. Delivery is already confirmed at this point.
    console.warn("Could not write request record:", error?.message || error);
  }
}

export function generateReference() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 5; i += 1) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `YK-${stamp}-${suffix}`;
}

export async function createInquiry(record) {
  const db = await getDb();
  if (db) {
    try {
      db.prepare(
        `INSERT INTO inquiries
         (reference, created_at, services, multiple, answers, budget, timeline, client, files, status, email_status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        record.reference,
        record.createdAt,
        JSON.stringify(record.services),
        record.multiple ? 1 : 0,
        JSON.stringify(record.answers),
        JSON.stringify(record.budget),
        JSON.stringify(record.timeline),
        JSON.stringify(record.client),
        JSON.stringify(record.files),
        "new",
        record.emailStatus || "not_configured"
      );
      return { persisted: true };
    } catch (error) {
      console.warn("Could not save inquiry to database:", error?.message || error);
    }
  }
  appendFallback("inquiries.jsonl", record);
  return { persisted: false };
}

// Stores the simplified 3-step request after Telegram has confirmed delivery.
export async function createProjectRequest(record) {
  const db = await getDb();
  if (db) {
    try {
      db.prepare(
        `INSERT INTO project_requests
         (reference, created_at, services, description, goal, reference_link, start_date, client, telegram_status, telegram_message_id, details, time_zone, submitted_at, budget, deadline)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        record.reference,
        record.createdAt,
        JSON.stringify(record.services),
        record.project.description,
        record.project.goal,
        record.project.reference,
        record.project.start,
        JSON.stringify(record.client),
        record.telegramStatus || "sent",
        record.telegramMessageId || null,
        JSON.stringify(record.details || {}),
        record.timeZone || "UTC",
        record.submittedAt || "",
        record.project.budget || "",
        record.project.deadline || ""
      );
      return { persisted: true };
    } catch (error) {
      console.warn("Could not save project request to database:", error?.message || error);
    }
  }
  appendFallback("project-requests.jsonl", record);
  return { persisted: false };
}

// Remove abandoned temporary uploads older than 24 hours.
export function cleanupTmp() {
  try {
    const now = Date.now();
    for (const name of fs.readdirSync(tmpDir)) {
      const dir = path.join(tmpDir, name);
      const stat = fs.statSync(dir);
      if (stat.isDirectory() && now - stat.mtimeMs > 24 * 60 * 60 * 1000) {
        fs.rmSync(dir, { recursive: true, force: true });
      }
    }
  } catch {
    // Cleanup is best-effort and never blocks a request.
  }
}

export function sanitizeName(name = "") {
  const base = path.basename(name).replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120);
  return base || "file";
}
