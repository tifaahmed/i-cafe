import { db, now, audit } from "./db";
import { UI_DEFAULTS } from "./ui-text";

export type UiRow = { key: string; group: string; def: string; value: string; custom: boolean };
export function listUiTexts(q?: string): UiRow[] {
  const saved = new Map((db().prepare("SELECT key, value FROM ui_texts").all() as { key: string; value: string }[]).map((r) => [r.key, r.value]));
  const needle = q?.trim().toLowerCase();
  return Object.entries(UI_DEFAULTS).map(([key, def]) => ({ key, group: key.split(".")[0], def, value: saved.get(key) || def, custom: !!saved.get(key) && saved.get(key) !== def }))
    .filter((r) => !needle || r.key.includes(needle) || r.value.toLowerCase().includes(needle) || r.def.toLowerCase().includes(needle))
    .sort((a, b) => a.group.localeCompare(b.group) || a.key.localeCompare(b.key));
}
export function saveUiText(userId: number, key: string, value: string): { ok: boolean; error?: string } {
  if (!(key in UI_DEFAULTS)) return { ok: false, error: "نص غير معروف." };
  const v = value.trim();
  if (v.length > 600) return { ok: false, error: "النص أطول من 600 حرف." };
  const before = (db().prepare("SELECT value FROM ui_texts WHERE key = ?").get(key) as { value: string } | undefined)?.value ?? UI_DEFAULTS[key];
  db().prepare("INSERT INTO ui_texts (key, value, updated_at, updated_by) VALUES (?,?,?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at, updated_by=excluded.updated_by").run(key, v, now(), userId);
  audit(userId, "update", "ui_texts", key, { before: { value: before }, after: { value: v || UI_DEFAULTS[key] } });
  return { ok: true };
}
// "Back to the default" keeps the row with an empty value (empty = default); nothing is deleted.
export const resetUiText = (userId: number, key: string) => saveUiText(userId, key, "");

export type MsgRow = { id: number; kind: string; name: string | null; email: string | null; phone: string | null; message: string | null; status: string; created_at: string; handled_at: string | null; deleted_at: string | null };
export function listMessages(o: { kind?: string; status?: string; q?: string; trashed?: boolean }) {
  const w = [`deleted_at IS ${o.trashed ? "NOT" : ""} NULL`]; const a: string[] = [];
  if (o.kind) { w.push("kind = ?"); a.push(o.kind); }
  if (o.status) { w.push("status = ?"); a.push(o.status); }
  if (o.q?.trim()) { w.push("(email LIKE ? ESCAPE '\\' OR name LIKE ? ESCAPE '\\' OR message LIKE ? ESCAPE '\\')"); const l = `%${o.q.trim().replace(/[\\%_]/g, (c) => "\\" + c)}%`; a.push(l, l, l); }
  return db().prepare(`SELECT * FROM form_messages WHERE ${w.join(" AND ")} ORDER BY id DESC LIMIT 300`).all(...a) as MsgRow[];
}
export const newMessageCount = () => (db().prepare("SELECT COUNT(*) c FROM form_messages WHERE status = 'new' AND deleted_at IS NULL").get() as { c: number }).c;
export function setMessageStatus(userId: number, id: number, status: "new" | "read" | "done") {
  db().prepare("UPDATE form_messages SET status = ?, handled_by = ?, handled_at = ? WHERE id = ?").run(status, userId, now(), id);
  audit(userId, "update", "form_messages", id, { after: { status } });
}
export function trashMessage(userId: number, id: number, on: boolean) {
  db().prepare("UPDATE form_messages SET deleted_at = ? WHERE id = ?").run(on ? now() : null, id);
  audit(userId, on ? "trash" : "restore", "form_messages", id);
}
export function deleteMessageForever(userId: number, id: number) {
  db().prepare("DELETE FROM form_messages WHERE id = ? AND deleted_at IS NOT NULL").run(id); // @destructive-approved: permanent delete of a message already in the trash, by `messages.delete` (audited)
  audit(userId, "delete", "form_messages", id);
}
