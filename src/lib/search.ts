import { db } from "./db";
import { entities, groupsDef } from "./entities";
import { getGroup } from "./content";
import { listUiTexts } from "./ui-admin";

// ---- matching -------------------------------------------------------------------------------
export type Kind = "whole" | "start" | "end" | "inside";
export const KINDS: Kind[] = ["whole", "start", "end", "inside"];
const W = "[\\p{L}\\p{N}\\p{M}]";
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // wildcard characters typed are literal

export type Match = { kind: Kind; word: string; index: number };

/** Every occurrence of q in text, classified by how it sits inside its word. */
export function findMatches(text: string, q: string, kinds: Kind[]): Match[] {
  if (!text || !q) return [];
  const re = new RegExp(esc(q), "giu");
  const wordRe = new RegExp(`${W}`, "u");
  const want = kinds.length === 0 || kinds.length === 4 ? null : new Set(kinds);
  const out: Match[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const i = m.index, j = i + m[0].length;
    const before = i > 0 && wordRe.test(text[i - 1] === "‏" ? " " : text[i - 1]);
    const after = j < text.length && wordRe.test(text[j]);
    const kind: Kind = !before && !after ? "whole" : !before ? "start" : !after ? "end" : "inside";
    if (!want || want.has(kind)) {
      let s = i, e = j;
      while (s > 0 && wordRe.test(text[s - 1])) s--;
      while (e < text.length && wordRe.test(text[e])) e++;
      out.push({ kind, word: text.slice(s, e), index: i });
    }
    if (m[0].length === 0) re.lastIndex++;
  }
  return out;
}

export function snippet(text: string, q: string, at: number, r = 48) {
  const s = Math.max(0, at - r), e = Math.min(text.length, at + q.length + r);
  return { before: (s > 0 ? "…" : "") + text.slice(s, at), hit: text.slice(at, at + q.length), after: text.slice(at + q.length, e) + (e < text.length ? "…" : "") };
}

// ---- database search ------------------------------------------------------------------------
export type FieldHit = { field: string; lang?: string; before: string; hit: string; after: string; count: number };
export type RecordHit = { title: string; fields: FieldHit[]; editUrl: string; openUrl?: string; trashed: boolean; deletedAt?: string; trashUrl?: string };
export type TableHit = { table: string; label: string; total: number; shown: number; records: RecordHit[] };
export type Summary = { total: number; records: number; tables: number; kinds: Record<Kind, number>; words: { word: string; kind: Kind; count: number }[] };

const SECRET = /(password|token|hash|secret|key|iban)/i;
const MAX_RECORDS = 6;
const strip = (h: string) => h.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export function searchDatabase(q: string, kinds: Kind[], allow: (perm: string) => boolean = () => true): { tables: TableHit[]; summary: Summary } {
  const all: Match[] = [];
  const tables: TableHit[] = [];
  const scan = (label: string, table: string, rows: { id: number | string; title: string; trashed: boolean; deletedAt?: string; editUrl: string; openUrl?: string; values: { field: string; lang?: string; text: string }[] }[]) => {
    const records: RecordHit[] = [];
    let total = 0;
    for (const r of rows) {
      const fields: FieldHit[] = [];
      for (const v of r.values) {
        if (SECRET.test(v.field)) continue;
        const ms = findMatches(v.text, q, kinds);
        if (!ms.length) continue;
        all.push(...ms);
        const sn = snippet(v.text, q, ms[0].index);
        fields.push({ field: v.field, lang: v.lang, ...sn, count: ms.length });
      }
      if (fields.length) {
        total++;
        records.push({ title: r.title, fields, editUrl: r.editUrl, openUrl: r.openUrl, trashed: r.trashed, deletedAt: r.deletedAt, trashUrl: r.trashed ? "/ibusinessc/trash" : undefined });
      }
    }
    records.sort((a, b) => Number(a.trashed) - Number(b.trashed)); // live first, trashed after
    if (total) tables.push({ table, label, total, shown: Math.min(total, MAX_RECORDS), records: records.slice(0, MAX_RECORDS) });
  };

  for (const e of entities) {
    if (!allow(`${e.perm}.view`)) continue;
    const rows = db().prepare(`SELECT * FROM ${e.table}`).all() as Record<string, string | number | null>[];
    const labelOf = (n: string) => e.fields.find((f) => f.name === n)?.label ?? n;
    scan(e.plural, e.table, rows.map((r) => ({
      id: Number(r.id), title: String(r[e.title] ?? ""), trashed: !!r.deleted_at, deletedAt: r.deleted_at ? String(r.deleted_at) : undefined,
      editUrl: `/ibusinessc/e/${e.key}/${r.id}`, openUrl: e.siteLinks(r)[0]?.url,
      values: e.searchable.map((c) => ({ field: labelOf(c), text: String(r[c] ?? "") })),
    })));
  }
  // fixed texts of the site (settings groups)
  const setRows = groupsDef.map((g) => {
    const vals = getGroup(g.key) as Record<string, string>; // defaults overlaid with what was saved
    return { id: g.key, title: g.label, trashed: false, editUrl: `/ibusinessc/settings/${g.key}`, values: g.fields.filter((f) => f.type !== "image" && f.type !== "url").map((f) => ({ field: f.label, text: String(vals[f.name] ?? "") })) };
  });
  if (allow("texts.edit")) scan("نصوص وصور الموقع", "settings", setRows);
  if (allow("uitexts.view")) scan("نصوص الواجهة", "ui_texts", listUiTexts().map((r) => ({ id: r.key, title: r.key, trashed: false, editUrl: `/ibusinessc/ui-texts?q=${encodeURIComponent(r.key)}`, values: [{ field: "النص", text: r.value }] })));
  // products & offers copied from ibusiness (both languages); a removed one counts as "trashed"
  if (allow("ibusiness.view")) for (const [table, label, titleKey, fieldsList] of [["ext_products", "المنتجات (ibusiness)", "name", ["name", "short_subject", "description"]], ["ext_offers", "العروض (ibusiness)", "title", ["title", "short_description", "full_description"]], ["ext_categories", "أقسام المنتجات (ibusiness)", "name", ["name"]]] as const) {
    const rows = db().prepare(`SELECT data, removed_at FROM ${table}`).all() as { data: string; removed_at: string | null }[];
    scan(label, table, rows.map((r) => {
      const d = JSON.parse(r.data);
      const t = (d[titleKey]?.ar ?? d[titleKey]?.en ?? "") as string;
      const values: { field: string; lang?: string; text: string }[] = [];
      for (const f of fieldsList) for (const lang of ["ar", "en"]) { const v = d[f]?.[lang]; if (typeof v === "string") values.push({ field: f, lang, text: strip(v) }); }
      return { id: d.id, title: t, trashed: !!r.removed_at, deletedAt: r.removed_at ?? undefined, editUrl: "/ibusinessc/store", values };
    }));
  }
  return { tables, summary: summarize(all, tables) };
}

export function summarize(ms: Match[], tables: { total: number }[] = [], recordsOverride?: number): Summary {
  const kinds: Record<Kind, number> = { whole: 0, start: 0, end: 0, inside: 0 };
  const words = new Map<string, { word: string; kind: Kind; count: number }>();
  for (const m of ms) {
    kinds[m.kind]++;
    const k = `${m.kind}:${m.word}`;
    const w = words.get(k) ?? { word: m.word, kind: m.kind, count: 0 };
    w.count++;
    words.set(k, w);
  }
  return { total: ms.length, records: recordsOverride ?? tables.reduce((n, t) => n + t.total, 0), tables: tables.length, kinds, words: [...words.values()].sort((a, b) => b.count - a.count).slice(0, 12) };
}

// ---- public pages -------------------------------------------------------------------------------
export function visibleText(html: string) {
  return html
    .replace(/<(script|style|noscript|template|svg)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]*\bhidden\b[^>]*>[\s\S]*?<\/[^>]+>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<[^>]+>/g, " ")           // a tag separates words…
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
    .replace(/\s+([،,.؟?!:;)])/g, "$1") // …but not punctuation
    .replace(/\s+/g, " ").trim();
}

export type PageHit = { path: string; title: string; count: number; whole: number; href: string };
export async function searchPages(q: string, kinds: Kind[], origin: string): Promise<{ pages: PageHit[]; matches: Match[]; scanned: number; error?: string }> {
  const paths = ["/", ...(db().prepare("SELECT slug FROM pages WHERE published = 1 AND deleted_at IS NULL").all() as { slug: string }[]).map((p) => `/pages/${p.slug}`)];
  const pages: PageHit[] = [];
  const matches: Match[] = [];
  let scanned = 0;
  let failed = 0;
  for (const p of paths) {
    try {
      const res = await fetch(origin + p, { cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!res.ok) { if (res.status !== 404) failed++; continue; }
      scanned++;
      const html = await res.text();
      const text = visibleText(html);
      const ms = findMatches(text, q, kinds);
      if (ms.length) {
        matches.push(...ms);
        const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? p;
        pages.push({ path: p, title, count: ms.length, whole: ms.filter((m) => m.kind === "whole").length, href: `${p}#:~:text=${encodeURIComponent(q)}` });
      }
    } catch { failed++; }
  }
  pages.sort((a, b) => b.count - a.count);
  return { pages, matches, scanned, error: failed && !scanned ? "تعذّر قراءة صفحات الموقع." : undefined };
}
