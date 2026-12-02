import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { migrations } from "./migrations";

type DB = Database.Database;
const g = globalThis as unknown as { __icafeDb?: DB };

export function dbPath() {
  return path.resolve(/*turbopackIgnore: true*/ process.env.ICAFE_DB_PATH || "./data/icafe.db");
}

/** One connection per process. WAL + synchronous reads: a page render never waits on the network. */
export function db(): DB {
  if (g.__icafeDb) return g.__icafeDb;
  const file = dbPath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const d = new Database(file);
  d.pragma("journal_mode = WAL");
  d.pragma("foreign_keys = ON");
  d.pragma("busy_timeout = 5000");
  d.exec("CREATE TABLE IF NOT EXISTS _migrations (id TEXT PRIMARY KEY, applied_at TEXT NOT NULL)");
  const done = new Set((d.prepare("SELECT id FROM _migrations").all() as { id: string }[]).map((r) => r.id));
  for (const m of migrations) {
    if (done.has(m.id)) continue;
    d.transaction(() => {
      d.exec(m.sql);
      d.prepare("INSERT INTO _migrations (id, applied_at) VALUES (?, ?)").run(m.id, new Date().toISOString());
    })();
  }
  g.__icafeDb = d;
  return d;
}

export const now = () => new Date().toISOString();

export function audit(userId: number | null, action: string, entity: string, entityId?: string | number, detail?: unknown) {
  db()
    .prepare("INSERT INTO audit_log (user_id, action, entity, entity_id, detail, at) VALUES (?,?,?,?,?,?)")
    .run(userId, action, entity, entityId == null ? null : String(entityId), detail == null ? null : JSON.stringify(detail), now());
}

export function getSetting<T = unknown>(key: string, fallback: T): T {
  const r = db().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined;
  if (!r) return fallback;
  try { return JSON.parse(r.value) as T; } catch { return fallback; }
}
export function setSetting(key: string, value: unknown) {
  db()
    .prepare("INSERT INTO settings (key, value, updated_at) VALUES (?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at")
    .run(key, JSON.stringify(value), now());
}
