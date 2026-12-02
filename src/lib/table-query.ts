// Turns the page URL into a list query, and back. The URL is the single source of truth for filters, sort, page and view (rule: state lives in the URL).
import type { Entity } from "./entities";
import { cairoDayStartUtc, nextDay } from "./datetime";
import type { ListQuery } from "./crud";

export type TableState = {
  q: string; sort: string; dir: "asc" | "desc"; page: number; per: number;
  f: Record<string, string>;          // column -> value
  show: "all" | "published" | "hidden";
  trash: boolean; view: "rows" | "cards";
  from: string; to: string;           // created-at day range (Cairo days)
  cols: string[] | null;              // chosen columns (null = default)
};
type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
export const PER_PAGES = [25, 50, 100];

export function parseState(e: Entity, sp: SP): TableState {
  const f: Record<string, string> = {};
  for (const fl of e.fields) { const v = one(sp[`f_${fl.name}`]).trim(); if (v) f[fl.name] = v.slice(0, 120); }
  const sortable = new Set(["sort", "created_at", "updated_at", ...e.fields.filter((x) => !x.secret).map((x) => x.name)]);
  const per = Number(one(sp.per)); 
  const picked = Array.isArray(sp.colpick) ? sp.colpick.join(",") : sp.colpick ?? "";
  const colsRaw = picked || one(sp.cols);
  const cols = colsRaw ? colsRaw.split(",").filter((c) => e.fields.some((x) => x.name === c) || c === "created_at" || c === "updated_at") : null;
  return {
    q: one(sp.q).trim().slice(0, 120), f,
    sort: sortable.has(one(sp.sort)) ? one(sp.sort) : "sort", dir: one(sp.dir) === "desc" ? "desc" : "asc",
    page: Math.max(1, Number(one(sp.page)) || 1), per: PER_PAGES.includes(per) ? per : 25,
    show: (["published", "hidden"] as const).find((x) => x === one(sp.show)) ?? "all",
    trash: one(sp.trash) === "1", view: one(sp.view) === "cards" ? "cards" : "rows",
    from: /^\d{4}-\d{2}-\d{2}$/.test(one(sp.from)) ? one(sp.from) : "", to: /^\d{4}-\d{2}-\d{2}$/.test(one(sp.to)) ? one(sp.to) : "",
    cols: cols && cols.length ? cols : null,
  };
}

export function toListQuery(s: TableState): ListQuery {
  const filters: Record<string, string> = { ...s.f };
  if (s.show === "published") filters.published = "1";
  if (s.show === "hidden") filters.published = "0";
  const range: ListQuery["range"] = {};
  const a = s.from && cairoDayStartUtc(s.from), b = s.to && cairoDayStartUtc(nextDay(s.to));
  if (a) range.from = a; if (b) range.to = b;
  return { q: s.q, filters, sort: s.sort, dir: s.dir, page: s.page, perPage: s.per, trashed: s.trash, range };
}

/** Rebuilds a query string with some values changed (everything else kept; defaults are left out so URLs stay short). */
export function qs(s: TableState, over: Partial<Record<string, string | number | null>> = {}): string {
  const p = new URLSearchParams();
  const put = (k: string, v: string | number | null | undefined, def = "") => { if (v != null && String(v) !== def && String(v) !== "") p.set(k, String(v)); };
  const o = (k: string, cur: string | number) => (k in over ? over[k] : cur);
  put("q", o("q", s.q) as string); put("sort", o("sort", s.sort) as string, "sort"); put("dir", o("dir", s.dir) as string, "asc");
  put("page", o("page", s.page) as number, "1"); put("per", o("per", s.per) as number, "25");
  put("show", o("show", s.show) as string, "all"); put("trash", o("trash", s.trash ? 1 : 0) as number, "0"); put("view", o("view", s.view) as string, "rows");
  put("from", o("from", s.from) as string); put("to", o("to", s.to) as string); put("cols", o("cols", s.cols?.join(",") ?? "") as string);
  for (const [k, v] of Object.entries(s.f)) put(`f_${k}`, (`f_${k}` in over ? over[`f_${k}`] : v) as string);
  for (const [k, v] of Object.entries(over)) if (k.startsWith("f_") && !(k.slice(2) in s.f)) put(k, v as string);
  const t = p.toString();
  return t ? "?" + t : "";
}
