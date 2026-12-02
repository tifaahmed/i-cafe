import { db } from "./db";
import type { Entity } from "./entities";

export type HistoryItem = { id: number; at: string; who: string | null; action: string; changes: { field: string; from: string; to: string }[]; canRevert: boolean };
const show = (v: unknown) => (v == null || v === "" ? "—" : String(v).length > 160 ? String(v).slice(0, 160) + "…" : String(v));

/** Everything that ever happened to one row: who, when and every field FROM -> TO (rule 18). */
export function historyOf(e: Entity, id: number): HistoryItem[] {
  const rows = db().prepare("SELECT a.id, a.at, a.action, a.detail, COALESCE(u.username, u.email) who FROM audit_log a LEFT JOIN admin_users u ON u.id = a.user_id WHERE a.entity = ? AND a.entity_id = ? ORDER BY a.id DESC LIMIT 100").all(e.table, String(id)) as { id: number; at: string; action: string; detail: string | null; who: string | null }[];
  const label = (n: string) => e.fields.find((f) => f.name === n)?.label ?? ({ sort: "الترتيب", published: "الظهور" } as Record<string, string>)[n] ?? n;
  return rows.map((r) => {
    let d: { before?: Record<string, unknown>; after?: Record<string, unknown> } & Record<string, unknown> = {};
    try { d = r.detail ? JSON.parse(r.detail) : {}; } catch { /* old row without detail */ }
    const changes: HistoryItem["changes"] = [];
    if (r.action === "update" && d.before && d.after) for (const [k, to] of Object.entries(d.after)) if (String(d.before[k] ?? "") !== String(to ?? "")) changes.push({ field: label(k), from: show(d.before[k]), to: show(to) });
    if (r.action === "create") for (const [k, v] of Object.entries(d)) if (e.fields.some((f) => f.name === k)) changes.push({ field: label(k), from: "—", to: show(v) });
    return { id: r.id, at: r.at, who: r.who, action: r.action, changes, canRevert: r.action === "update" && !!d.before && changes.length > 0 };
  });
}

/** The values a revert would write back (only the entity's own editable fields). */
export function revertValues(e: Entity, auditId: number, id: number): Record<string, string | number | null> | null {
  const r = db().prepare("SELECT detail FROM audit_log WHERE id = ? AND entity = ? AND entity_id = ? AND action = 'update'").get(auditId, e.table, String(id)) as { detail: string } | undefined;
  if (!r) return null;
  const before = (JSON.parse(r.detail) as { before?: Record<string, string | number | null> }).before;
  if (!before) return null;
  return Object.fromEntries(e.fields.filter((f) => !f.secret).map((f) => [f.name, before[f.name] ?? null]));
}
