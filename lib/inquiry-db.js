import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

export const dataDir = path.join(process.cwd(), "data");
export const uploadDir = path.join(dataDir, "uploads");
export const tmpDir = path.join(uploadDir, "tmp");

fs.mkdirSync(tmpDir, { recursive: true });

let database;
export function getDb() {
  if (!database) {
    database = new DatabaseSync(path.join(dataDir, "inquiries.sqlite"));
    database.exec(`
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
        telegram_message_id TEXT
      )
    `);
  }
  return database;
}

export function generateReference() {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 5; i += 1) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `YK-${stamp}-${suffix}`;
}

export function createInquiry(record) {
  getDb()
    .prepare(
      `INSERT INTO inquiries
       (reference, created_at, services, multiple, answers, budget, timeline, client, files, status, email_status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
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
}

// Stores the simplified 3-step request after Telegram has confirmed delivery.
export function createProjectRequest(record) {
  getDb()
    .prepare(
      `INSERT INTO project_requests
       (reference, created_at, services, description, goal, reference_link, start_date, client, telegram_status, telegram_message_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      record.reference,
      record.createdAt,
      JSON.stringify(record.services),
      record.project.description,
      record.project.goal,
      record.project.reference,
      record.project.start,
      JSON.stringify(record.client),
      record.telegramStatus || "sent",
      record.telegramMessageId || null
    );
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
