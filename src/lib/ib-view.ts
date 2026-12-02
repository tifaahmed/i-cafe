// Read-only views over the copies of ibusiness data (products, offers, categories, orders). Nothing here writes.
import { db } from "./db";
import { fmtDateTime } from "./datetime";

export type IbKind = "products" | "offers" | "categories" | "orders";
type L = Record<string, string> | string | null | undefined;
const ar = (v: L) => (typeof v === "string" ? v : v?.ar || v?.en || "");
const money = (n: unknown) => (n == null || n === "" ? "" : `${Number(n).toFixed(2)} ج.م`);

type Def = { label: string; one: string; table: string; perm: string; cols: { key: string; label: string }[]; cells: (d: Record<string, any>) => Record<string, string>; title: (d: Record<string, any>) => string; image?: boolean };
export const IB: Record<IbKind, Def> = {
  products: { label: "المنتجات", one: "منتج", table: "ext_products", perm: "ibusiness.view", image: true,
    cols: [{ key: "name", label: "الاسم" }, { key: "type", label: "القسم" }, { key: "price", label: "السعر" }, { key: "member", label: "سعر الأعضاء" }, { key: "stock", label: "التوفر" }],
    title: (d) => ar(d.name),
    cells: (d) => ({ name: ar(d.name), type: d.product_type ? ar(d.product_type.name) : "", price: money(d.old_price ?? d.new_price ?? d.price), member: money(d.new_price), stock: d.is_available === false || d.stock === 0 ? "غير متاح" : "متاح" }) },
  offers: { label: "العروض", one: "عرض", table: "ext_offers", perm: "ibusiness.view", image: true,
    cols: [{ key: "title", label: "العنوان" }, { key: "place", label: "المكان" }, { key: "price", label: "السعر" }],
    title: (d) => ar(d.title),
    cells: (d) => ({ title: ar(d.title), place: ar(d.place_name ?? d.place), price: money(d.price ?? d.new_price) }) },
  categories: { label: "أقسام المنتجات", one: "قسم", table: "ext_categories", perm: "ibusiness.view",
    cols: [{ key: "name", label: "الاسم" }, { key: "slug", label: "الرابط" }],
    title: (d) => ar(d.name), cells: (d) => ({ name: ar(d.name), slug: String(d.slug ?? "") }) },
  orders: { label: "الطلبات", one: "طلب", table: "ext_orders", perm: "ibusiness.view",
    cols: [{ key: "code", label: "الكود" }, { key: "customer", label: "العميل" }, { key: "phone", label: "الموبايل" }, { key: "total", label: "الإجمالي" }, { key: "status", label: "الحالة" }, { key: "at", label: "التاريخ" }],
    title: (d) => String(d.order_code ?? ""),
    cells: (d) => ({ code: String(d.order_code ?? ""), customer: String(d.customer_full_name ?? ""), phone: String(d.customer_phone ?? ""), total: money(d.total_amount), status: [d.order_status, d.payment_status].filter(Boolean).join(" · "), at: fmtDateTime(d.created_at) }) },
};
export const isKind = (k: string): k is IbKind => k in IB;

export function listIb(kind: IbKind, o: { q?: string; page?: number; per?: number; removed?: boolean }) {
  const def = IB[kind];
  const per = o.per ?? 25;
  const all = (db().prepare(`SELECT id, data, removed_at, fetched_at${kind === "orders" ? "" : ", slug"} FROM ${def.table} WHERE removed_at IS ${o.removed ? "NOT" : ""} NULL ORDER BY id DESC`).all() as { id: number; data: string; removed_at: string | null; fetched_at: string }[])
    .map((r) => { const d = JSON.parse(r.data); return { id: r.id, d, cells: def.cells(d), fetched_at: r.fetched_at, removed_at: r.removed_at }; });
  const q = o.q?.trim().toLowerCase();
  const rows = q ? all.filter((r) => Object.values(r.cells).some((v) => v.toLowerCase().includes(q))) : all;
  const pages = Math.max(1, Math.ceil(rows.length / per));
  const page = Math.min(Math.max(o.page ?? 1, 1), pages);
  return { total: rows.length, page, pages, rows: rows.slice((page - 1) * per, page * per), liveCount: (db().prepare(`SELECT COUNT(*) c FROM ${def.table} WHERE removed_at IS NULL`).get() as { c: number }).c, removedCount: (db().prepare(`SELECT COUNT(*) c FROM ${def.table} WHERE removed_at IS NOT NULL`).get() as { c: number }).c };
}
export function getIb(kind: IbKind, id: number) {
  const r = db().prepare(`SELECT id, data, removed_at, fetched_at FROM ${IB[kind].table} WHERE id = ?`).get(id) as { id: number; data: string; removed_at: string | null; fetched_at: string } | undefined;
  return r && { ...r, d: JSON.parse(r.data) as Record<string, any> };
}
