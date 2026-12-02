// Nothing fails silently: server errors, action errors and browser errors land in `error_logs`, one row per distinct problem with a count.
import crypto from "node:crypto";
import { audit, db, now, redact } from "./db";

const clip = (t: string, n: number) => (t.length > n ? t.slice(0, n) + "…" : t);
/** Strips things that must not be stored: emails, long digit runs (phones/cards), bearer tokens. */
const scrub = (t: string) => t.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, "<email>").replace(/\b\d{9,}\b/g, "<number>").replace(/Bearer\s+[\w.-]+/gi, "Bearer <token>");

export function recordProblem(source: "server" | "browser" | "action", message: string, detail?: string, url?: string) {
  const msg = clip(scrub(message), 500);
  const fp = crypto.createHash("sha1").update(`${source}|${msg}|${(url ?? "").replace(/\d+/g, "#")}`).digest("hex");
  const t = now();
  try {
    // a problem that comes back after being marked solved is opened again
    db().prepare(`INSERT INTO error_logs (fingerprint, source, message, detail, url, count, first_at, last_at) VALUES (?,?,?,?,?,1,?,?)
      ON CONFLICT(fingerprint) DO UPDATE SET count = count + 1, last_at = excluded.last_at, resolved = 0, resolved_at = NULL, resolved_by = NULL`)
      .run(fp, source, msg, detail ? clip(scrub(detail), 4000) : null, url ? clip(url, 300) : null, t, t);
    prune();
  } catch (e) {
    console.error("[errors] could not record", e); // the logger itself must never throw into a request
  }
}
/** Use in every catch that does not rethrow. */
export function logCatch(scope: string, err: unknown, ctx?: unknown) {
  const e = err instanceof Error ? err : new Error(String(err));
  recordProblem("server", `${scope}: ${e.message}`, [e.stack, ctx ? JSON.stringify(redact(ctx)) : ""].filter(Boolean).join("\n"));
}

let lastPrune = 0;
/** Rows not seen for 14 days go away, at most once an hour, inside a normal write (no scheduler). */
function prune() {
  if (Date.now() - lastPrune < 3600_000) return;
  lastPrune = Date.now();
  db().prepare("DELETE FROM error_logs WHERE last_at < ?").run(new Date(Date.now() - 14 * 86400_000).toISOString()); // @destructive-approved: expiry of the diagnostic error log (rule 43: 14 days)
}

export function listProblems(opts: { resolved?: boolean; q?: string } = {}) {
  const where: string[] = []; const args: (string | number)[] = [];
  if (opts.resolved !== undefined) { where.push("resolved = ?"); args.push(opts.resolved ? 1 : 0); }
  if (opts.q) { where.push("message LIKE ? ESCAPE '\\'"); args.push(`%${opts.q.replace(/[\\%_]/g, (c) => "\\" + c)}%`); }
  return db().prepare(`SELECT * FROM error_logs ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY last_at DESC LIMIT 300`).all(...args) as {
    id: number; source: string; message: string; detail: string | null; url: string | null; count: number; first_at: string; last_at: string; resolved: number; resolved_at: string | null }[];
}
export const openProblemCount = () => (db().prepare("SELECT COUNT(*) c FROM error_logs WHERE resolved = 0 AND last_at > ?").get(new Date(Date.now() - 7 * 86400_000).toISOString()) as { c: number }).c;

export function resolveProblem(userId: number, id: number, solved: boolean) {
  db().prepare("UPDATE error_logs SET resolved = ?, resolved_at = ?, resolved_by = ? WHERE id = ?").run(solved ? 1 : 0, solved ? now() : null, solved ? userId : null, id);
  audit(userId, solved ? "resolve" : "reopen", "error_logs", id);
}
export function deleteProblem(userId: number, id: number) {
  db().prepare("DELETE FROM error_logs WHERE id = ?").run(id); // @destructive-approved: permanent delete of a diagnostic row, by `errors.delete` only, audited
  audit(userId, "delete", "error_logs", id);
}
export function deleteResolved(userId: number) {
  const n = db().prepare("DELETE FROM error_logs WHERE resolved = 1").run().changes; // @destructive-approved: bulk "delete the solved ones", by `errors.delete` only, audited
  audit(userId, "delete_resolved", "error_logs", undefined, { n });
  return n;
}
