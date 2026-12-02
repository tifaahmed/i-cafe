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

export function saveGroup(key: string, values: Record<string, string>, userId: number) {
  const g = groupsDef.find((x) => x.key === key);
  if (!g) return;
  for (const fl of g.fields) if (fl.type === "url" && values[fl.name] && !SAFE_URL.test(values[fl.name])) throw new Error(`«${fl.label}» رابط غير صالح`);
  const before = db().prepare("SELECT value FROM settings WHERE key = ?").get(`content.${key}`);
  setSetting(`content.${key}`, values);
  audit(userId, "update", "settings", key, { before, after: values });
}

export const trashCounts = () => entities.map((e) => ({ e, n: (db().prepare(`SELECT COUNT(*) c FROM ${e.table} WHERE deleted_at IS NOT NULL`).get() as { c: number }).c })).filter((x) => x.n > 0);
