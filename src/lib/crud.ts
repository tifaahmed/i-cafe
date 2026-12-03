import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { audit, db, now, setSetting } from "./db";
import { entities, groupsDef, type Entity, type Field } from "./entities";
import { SAFE_URL, checkField } from "./rules";

export type Row = Record<string, string | number | null>;
const col = (n: string) => { if (!/^[a-z_]+$/.test(n)) throw new Error("bad column"); return n; };

export function listRows(e: Entity, trashed = false): Row[] {
  return db().prepare(`SELECT * FROM ${e.table} WHERE deleted_at IS ${trashed ? "NOT" : ""} NULL ORDER BY ${e.table === "nav_links" ? "location, COALESCE(parent_id, id), parent_id IS NOT NULL, sort, id" : "sort, id"}`).all() as Row[];
}
export type ListQuery = {
  page?: number; perPage?: number;
  sort?: string; dir?: "asc" | "desc";
  q?: string;                              // text search over the entity's searchable columns
  filters?: Record<string, string>;        // column -> exact value (select/bool) or text (contains)
  trashed?: boolean;
  range?: { from?: string; to?: string };  // created_at between two UTC instants (a Cairo day range, already converted)
};
const likeEsc = (t: string) => t.replace(/[\\%_]/g, (c) => "\\" + c);
/** Server-side list: whitelisted columns only, parameterised, LIKE with ESCAPE (typed % and _ are literal). */
export function listPage(e: Entity, qy: ListQuery = {}): { rows: Row[]; total: number; page: number; perPage: number; pages: number } {
  const perPage = Math.min(Math.max(qy.perPage ?? 25, 1), 200);
  const where: string[] = [`deleted_at IS ${qy.trashed ? "NOT" : ""} NULL`];
  const args: (string | number)[] = [];
  const colsOk = new Set(["id", "sort", "published", "created_at", "updated_at", ...e.fields.map((f) => f.name)]);
  if (qy.q?.trim()) {
    const cols = e.searchable.filter((c) => colsOk.has(c));
    if (cols.length) { where.push("(" + cols.map((c) => `${col(c)} LIKE ? ESCAPE '\\'`).join(" OR ") + ")"); cols.forEach(() => args.push(`%${likeEsc(qy.q!.trim())}%`)); }
  }
  for (const [c, v] of Object.entries(qy.filters ?? {})) {
    if (!colsOk.has(c) || v === "") continue;
    const f = e.fields.find((x) => x.name === c);
    if (f && !f.secret && (f.type === "text" || f.type === "textarea" || f.type === "url" || f.type === "slug" || f.type === "markdown")) { where.push(`${col(c)} LIKE ? ESCAPE '\\'`); args.push(`%${likeEsc(v)}%`); }
    else { where.push(`${col(c)} = ?`); args.push(v); }
  }
  if (qy.range?.from) { where.push("created_at >= ?"); args.push(qy.range.from); }
  if (qy.range?.to) { where.push("created_at < ?"); args.push(qy.range.to); }
  const sort = qy.sort && colsOk.has(qy.sort) ? col(qy.sort) : "sort";
  const dir = qy.dir === "desc" ? "DESC" : "ASC";
  const total = (db().prepare(`SELECT COUNT(*) c FROM ${e.table} WHERE ${where.join(" AND ")}`).get(...args) as { c: number }).c;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(qy.page ?? 1, 1), pages);
  const rows = db().prepare(`SELECT * FROM ${e.table} WHERE ${where.join(" AND ")} ORDER BY ${sort} ${dir}, id ASC LIMIT ? OFFSET ?`).all(...args, perPage, (page - 1) * perPage) as Row[];
  return { rows, total, page, perPage, pages };
}

export const getRow = (e: Entity, id: number) => db().prepare(`SELECT * FROM ${e.table} WHERE id = ?`).get(id) as Row | undefined;

export function mediaRoot() {
  return path.resolve(/*turbopackIgnore: true*/ path.dirname(process.env.ICAFE_DB_PATH || "./data/icafe.db"), "media");
}
const IMG_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/avif": "avif", "image/gif": "gif" };

export async function saveUpload(file: File): Promise<string> {
  const ext = IMG_TYPES[file.type];
  if (!ext) throw new Error("نوع الصورة غير مدعوم (PNG / JPG / WebP / AVIF / GIF).");
  if (file.size > 10 * 1024 * 1024) throw new Error("الصورة أكبر من 10 ميجا.");
  const buf = Buffer.from(await file.arrayBuffer());
  const name = crypto.createHash("sha1").update(buf).digest("hex").slice(0, 20) + "." + ext;
  const dir = path.join(mediaRoot(), "up");
  fs.mkdirSync(dir, { recursive: true });
  const target = path.join(dir, name);
  if (!fs.existsSync(target)) fs.writeFileSync(target, buf); // never overwrite an existing file
  return `/media/up/${name}`;
}

async function readFields(fields: Field[], form: FormData, current?: Row): Promise<{ values: Record<string, string | number | null>; error?: string }> {
  const values: Record<string, string | number | null> = {};
  for (const fl of fields) {
    let v: string | number | null;
    if (fl.type === "image") {
      const file = form.get(`${fl.name}__file`);
      const typed = String(form.get(fl.name) ?? "").trim();
      if (file instanceof File && file.size > 0) {
        try { v = await saveUpload(file); } catch (err) { return { values, error: `${fl.label}: ${(err as Error).message}` }; }
      } else v = typed || (current?.[fl.name] as string) || null;
    } else if (fl.type === "parent") {
      const raw = String(form.get(fl.name) ?? "");
      v = raw ? Number(raw) : null;
    } else if (fl.type === "number") {
      v = Number(form.get(fl.name) ?? 0) || 0;
    } else {
      v = String(form.get(fl.name) ?? "").trim();
      const bad = checkField(fl, v);
      if (bad) return { values, error: bad };
    }
    values[fl.name] = v;
  }
  return { values };
}

export async function saveRow(e: Entity, id: number | null, form: FormData, userId: number): Promise<{ ok: boolean; id?: number; error?: string }> {
  const existing = id ? getRow(e, id) : undefined;
  if (id && !existing) return { ok: false, error: "السجل غير موجود." };
  const { values, error } = await readFields(e.fields, form, existing);
  if (error) return { ok: false, error };
    if (e.key === "nav" && values.parent_id && id && Number(values.parent_id) === id) return { ok: false, error: "الرابط لا يتبع نفسه." };
  const sort: number = form.get("sort") != null && form.get("sort") !== "" ? Number(form.get("sort")) : (existing?.sort as number) ?? ((db().prepare(`SELECT COALESCE(MAX(sort),0)+10 s FROM ${e.table}`).get() as { s: number }).s);
  const published = form.get("published") ? 1 : 0;
  const t = now();
  try {
    if (existing) {
      const sets = [...e.fields.map((f) => `${col(f.name)} = @${f.name}`), "sort = @sort", "published = @published", "updated_at = @t", "updated_by = @by"].join(", ");
      db().prepare(`UPDATE ${e.table} SET ${sets} WHERE id = @id`).run({ ...values, sort, published, t, id, by: userId });
      audit(userId, "update", e.table, id!, { before: existing, after: values });
      return { ok: true, id: id! };
    }
    const names = [...e.fields.map((f) => col(f.name)), "sort", "published", "created_at", "updated_at", "created_by", "updated_by"];
    const r = db().prepare(`INSERT INTO ${e.table} (${names.join(",")}) VALUES (${names.map((n) => "@" + n).join(",")})`).run({ ...values, sort, published, created_at: t, updated_at: t, created_by: userId, updated_by: userId });
    audit(userId, "create", e.table, Number(r.lastInsertRowid), values);
    return { ok: true, id: Number(r.lastInsertRowid) };
  } catch (err) {
    const msg = (err as Error).message;
    return { ok: false, error: msg.includes("UNIQUE") ? "القيمة دي مستخدمة قبل كده (slug مكرر)." : "تعذّر الحفظ." };
  }
}

/** Puts an earlier version of a row back (a normal update, so it is audited too and can itself be undone). */
export function revertRow(e: Entity, id: number, values: Record<string, string | number | null>, userId: number) {
  const before = getRow(e, id);
  if (!before) return false;
  const sets = e.fields.map((f) => `${col(f.name)} = @${f.name}`).concat("updated_at = @t").join(", ");
  db().prepare(`UPDATE ${e.table} SET ${sets} WHERE id = @id`).run({ ...values, t: now(), id });
  audit(userId, "update", e.table, id, { before, after: values, reverted: true });
  return true;
}

/** Safe delete: moves to the trash (deleted_at); children of a nav link go with it and come back with it. */
export function trashRow(e: Entity, id: number, userId: number) {
  const t = now();
  db().prepare(`UPDATE ${e.table} SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL`).run(t, t, id);
  if (e.key === "nav") db().prepare("UPDATE nav_links SET deleted_at = ?, updated_at = ? WHERE parent_id = ? AND deleted_at IS NULL").run(t, t, id);
  audit(userId, "trash", e.table, id);
}
export function restoreRow(e: Entity, id: number, userId: number) {
  const t = now();
  const row = getRow(e, id);
  db().prepare(`UPDATE ${e.table} SET deleted_at = NULL, updated_at = ? WHERE id = ?`).run(t, id);
  if (e.key === "nav" && row) db().prepare("UPDATE nav_links SET deleted_at = NULL, updated_at = ? WHERE parent_id = ? AND deleted_at = ?").run(t, id, row.deleted_at);
  audit(userId, "restore", e.table, id);
}
export function setPublished(e: Entity, id: number, on: boolean, userId: number) {
  db().prepare(`UPDATE ${e.table} SET published = ?, updated_at = ? WHERE id = ?`).run(on ? 1 : 0, now(), id);
  audit(userId, on ? "publish" : "unpublish", e.table, id);
}
export function move(e: Entity, id: number, dir: -1 | 1, userId: number) {
  const rows = listRows(e).filter((r) => e.key !== "nav" || (r.location === getRow(e, id)?.location && r.parent_id === getRow(e, id)?.parent_id));
  const i = rows.findIndex((r) => r.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= rows.length) return;
  const a = rows[i], b = rows[j];
  const upd = db().prepare(`UPDATE ${e.table} SET sort = ?, updated_at = ? WHERE id = ?`);
  db().transaction(() => {
    // equal sorts must still swap: renumber the pair by position
    upd.run(Number(b.sort) === Number(a.sort) ? Number(b.sort) + dir : b.sort, now(), a.id);
    upd.run(a.sort, now(), b.id);
  })();
  audit(userId, "move", e.table, id, { dir });
}

/** Drag and drop: the given rows swap their existing sort positions into the new order. Rows outside the list never move. */
export function reorder(e: Entity, ids: number[], userId: number): boolean {
  if (ids.length < 2 || ids.length > 200 || new Set(ids).size !== ids.length) return false;
  const rows = ids.map((id) => getRow(e, id));
  if (rows.some((x) => !x || x.deleted_at)) return false;
  if (e.key === "nav" && new Set(rows.map((x) => `${x!.location}|${x!.parent_id}`)).size > 1) return false;
  const slots = rows.map((x) => Number(x!.sort)).sort((a, b) => a - b);
  for (let i = 1; i < slots.length; i++) if (slots[i] <= slots[i - 1]) slots[i] = slots[i - 1] + 1; // equal positions must still hold an order
  const upd = db().prepare(`UPDATE ${e.table} SET sort = ?, updated_at = ? WHERE id = ?`);
  const changed = ids.map((id, i) => ({ id, sort: slots[i], was: Number(rows[i]!.sort) })).filter((x) => x.sort !== x.was);
  db().transaction(() => { for (const c of changed) upd.run(c.sort, now(), c.id); })();
  for (const c of changed) audit(userId, "move", e.table, c.id, { from: c.was, to: c.sort });
  return true;
}

export function saveGroup(key: string, values: Record<string, string>, userId: number) {
  const g = groupsDef.find((x) => x.key === key);
  if (!g) return;
  for (const fl of g.fields) if (fl.type === "url" && values[fl.name] && !SAFE_URL.test(values[fl.name])) throw new Error(`«${fl.label}» رابط غير صالح`);
  const before = db().prepare("SELECT value FROM settings WHERE key = ?").get(`content.${key}`);
  setSetting(`content.${key}`, values);
  audit(userId, "update", "settings", key, { before, after: values });
}

export const trashCounts = () => entities.map((e) => ({ e, n: (db().prepare(`SELECT COUNT(*) c FROM ${e.table} WHERE deleted_at IS NOT NULL`).get() as { c: number }).c })).filter((x) => x.n > 0);

/** Counts for the tiles above a table: everything / shown / hidden / in the trash. */
export function countsOf(e: Entity) {
  const c = (w: string) => (db().prepare(`SELECT COUNT(*) c FROM ${e.table} WHERE ${w}`).get() as { c: number }).c;
  return { all: c("deleted_at IS NULL"), published: c("deleted_at IS NULL AND published = 1"), hidden: c("deleted_at IS NULL AND published = 0"), trash: c("deleted_at IS NOT NULL") };
}
/** Values for the search suggestions of one column: similar to what was typed, with how many rows hold them. */
export function suggest(e: Entity, field: string, q: string, limit = 8): { value: string; n: number; image?: string }[] {
  const f = e.fields.find((x) => x.name === field && !x.secret);
  if (!f || f.type === "image" || f.type === "parent") return [];
  const imageCol = e.fields.find((x) => x.type === "image")?.name;
  const sel = `${col(field)} AS value, COUNT(*) AS n${imageCol ? `, MAX(${col(imageCol)}) AS image` : ""}`;
  const base = `FROM ${e.table} WHERE deleted_at IS NULL AND ${col(field)} IS NOT NULL AND ${col(field)} <> ''`;
  if (!q.trim()) return db().prepare(`SELECT ${sel} ${base} GROUP BY ${col(field)} ORDER BY RANDOM() LIMIT ?`).all(limit) as { value: string; n: number; image?: string }[];
  return db().prepare(`SELECT ${sel} ${base} AND ${col(field)} LIKE ? ESCAPE '\\' GROUP BY ${col(field)} ORDER BY n DESC, value LIMIT ?`).all(`%${likeEsc(q.trim())}%`, limit) as { value: string; n: number; image?: string }[];
}
/** What points at a row (shown in the delete confirmation): child rows and places that use it. */
export function usagesOf(e: Entity, row: Row): { label: string; n: number }[] {
  const out: { label: string; n: number }[] = [];
  for (const c of e.children ?? []) {
    const ce = entities.find((x) => x.key === c.entity)!;
    const n = (db().prepare(`SELECT COUNT(*) c FROM ${ce.table} WHERE ${col(c.fk)} = ? AND deleted_at IS NULL`).get(row.id) as { c: number }).c;
    if (n) out.push({ label: ce.plural, n });
  }
  if (e.key === "pages") {
    const n = (db().prepare("SELECT COUNT(*) c FROM nav_links WHERE deleted_at IS NULL AND (href = ? OR href = ?)").get(`/pages/${row.slug}`, `/policies/${row.slug}`) as { c: number }).c;
    if (n) out.push({ label: "روابط قوائم بتشاور على الصفحة", n });
    const r = (db().prepare("SELECT COUNT(*) c FROM redirects WHERE deleted_at IS NULL AND (to_path = ? OR to_path = ?)").get(`/pages/${row.slug}`, `/policies/${row.slug}`) as { c: number }).c;
    if (r) out.push({ label: "تحويلات بتودّي للصفحة", n: r });
  }
  return out;
}
/** Permanent delete: only for a row already in the trash, with its trashed children. Needs `<table>.delete`, and is audited. */
export function deleteForever(e: Entity, id: number, userId: number): { ok: boolean; error?: string } {
  const row = getRow(e, id);
  if (!row) return { ok: false, error: "السجل غير موجود." };
  if (!row.deleted_at) return { ok: false, error: "الحذف النهائي من السلة بس." };
  db().transaction(() => {
    for (const c of e.children ?? []) { const ce = entities.find((x) => x.key === c.entity)!; db().prepare(`DELETE FROM ${ce.table} WHERE ${col(c.fk)} = ? AND deleted_at IS NOT NULL`).run(id); } // @destructive-approved: trashed children go with their trashed parent (audited)
    db().prepare(`DELETE FROM ${e.table} WHERE id = ? AND deleted_at IS NOT NULL`).run(id); // @destructive-approved: permanent delete of a row already in the trash, by `<table>.delete` (audited)
  })();
  audit(userId, "delete", e.table, id, { before: row });
  return { ok: true };
}
