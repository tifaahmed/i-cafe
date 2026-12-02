import { db, getSetting, now } from "./db";
import * as D from "./content-defaults";
import seedPages from "@/data/seed-pages.json";

/** Seeds the site's original content once per empty table (additive: never overwrites what the dashboard holds). */
let seeded = false;
function seed() {
  if (seeded) return;
  seeded = true;
  const d = db();
  const t = now();
  d.transaction(() => {
    if (!(d.prepare("SELECT 1 FROM nav_links LIMIT 1").get())) {
      const ins = d.prepare("INSERT INTO nav_links (location, parent_id, label, href, sort, created_at, updated_at) VALUES (?,?,?,?,?,?,?)");
      D.seedNav.forEach((n, i) => {
        const id = Number(ins.run(n.location, null, n.label, n.href, i * 10, t, t).lastInsertRowid);
        n.children?.forEach(([l, h], j) => ins.run(n.location, id, l, h, j * 10, t, t));
      });
    }
    if (!(d.prepare("SELECT 1 FROM faq_items LIMIT 1").get())) {
      const ins = d.prepare("INSERT INTO faq_items (question, answer, sort, created_at, updated_at) VALUES (?,?,?,?,?)");
      D.seedFaq.forEach(([q, a], i) => ins.run(q, a, i * 10, t, t));
    }
    if (!(d.prepare("SELECT 1 FROM home_tiles LIMIT 1").get())) {
      const ins = d.prepare("INSERT INTO home_tiles (title, text, href, image, sort, created_at, updated_at) VALUES (?,?,?,?,?,?,?)");
      D.seedTiles.forEach(([a, b, c, e], i) => ins.run(a, b, c, e, i * 10, t, t));
    }
    // Pages: add the ones that are missing (by slug). Never touches a page the dashboard already holds.
    {
      const ins = d.prepare("INSERT OR IGNORE INTO pages (slug, title, body, meta_description, sort, created_at, updated_at) VALUES (?,?,?,?,?,?,?)");
      (seedPages as { slug: string; title: string; body: string; meta_description: string }[]).forEach((pg, i) => ins.run(pg.slug, pg.title, pg.body, pg.meta_description, i * 10, t, t));
    }
    // Old Shopify product/collection links that no longer exist → the shop page, editable in the dashboard.
    if (!(d.prepare("SELECT 1 FROM redirects LIMIT 1").get())) {
      const ins = d.prepare("INSERT OR IGNORE INTO redirects (from_path, to_path, sort, created_at, updated_at) VALUES (?,?,?,?,?)");
      const old = new Set<string>(["/collections/frontpage", "/collections/اسبرسو", "/collections/قهوة-سريعة-التحضير", "/collections/كاكو", "/collections/turkish-coffee-plain", "/collections/turkish-coffee-cardamom"]);
      const text = JSON.stringify(seedPages) + JSON.stringify(D.seedNav) + JSON.stringify(D.seedTiles) + JSON.stringify(D.seedServices);
      for (const m of text.matchAll(/\/(?:products|collections)\/([^"?#\\\s<>]+)/g)) if (m[1] !== "all") old.add(`/${m[0].split("/")[1]}/${decodeURIComponent(m[1])}`);
      [...old].sort().forEach((f, i) => ins.run(f, "/collections/all", i * 10, t, t));
    }
    if (!(d.prepare("SELECT 1 FROM service_items LIMIT 1").get())) {
      const ins = d.prepare("INSERT INTO service_items (title, text, href, icon, sort, created_at, updated_at) VALUES (?,?,?,?,?,?,?)");
      D.seedServices.forEach(([a, b, c, e], i) => ins.run(a, b, c, e, i * 10, t, t));
    }
  })();
}

export type NavLink = { id: number; label: string; href: string; children: { id: number; label: string; href: string }[] };

export function getNav(location: string): NavLink[] {
  seed();
  const rows = db().prepare("SELECT id, parent_id, label, href FROM nav_links WHERE location = ? AND published = 1 AND deleted_at IS NULL ORDER BY sort, id").all(location) as { id: number; parent_id: number | null; label: string; href: string }[];
  const top = rows.filter((r) => !r.parent_id).map((r) => ({ id: r.id, label: r.label, href: r.href, children: [] as NavLink["children"] }));
  for (const r of rows) if (r.parent_id) top.find((x) => x.id === r.parent_id)?.children.push({ id: r.id, label: r.label, href: r.href });
  return top;
}
const list = <T,>(sql: string) => { seed(); return db().prepare(sql).all() as T[]; };
export const getFaq = () => list<{ id: number; question: string; answer: string }>("SELECT id, question, answer FROM faq_items WHERE published=1 AND deleted_at IS NULL ORDER BY sort, id");
export const getTiles = () => list<{ id: number; title: string; text: string; href: string; image: string }>("SELECT id, title, text, href, image FROM home_tiles WHERE published=1 AND deleted_at IS NULL ORDER BY sort, id");
export const getServices = () => list<{ id: number; title: string; text: string; href: string; icon: string }>("SELECT id, title, text, href, icon FROM service_items WHERE published=1 AND deleted_at IS NULL ORDER BY sort, id");
export const getPage = (slug: string) => { seed(); return db().prepare("SELECT * FROM pages WHERE slug=? AND published=1 AND deleted_at IS NULL").get(slug) as { id: number; slug: string; title: string; body: string; meta_description: string | null } | undefined; };

export const groups = { hero: D.heroDefaults, banner: D.bannerDefaults, brewing: D.brewingDefaults, sections: D.sectionsDefaults, site: D.siteDefaults } as const;
export type GroupKey = keyof typeof groups;
/** A settings group = defaults overlaid with what the dashboard saved (so a new field never comes back empty). */
export function getGroup<K extends GroupKey>(key: K): (typeof groups)[K] {
  return { ...groups[key], ...getSetting<Record<string, string>>(`content.${key}`, {}) } as (typeof groups)[K];
}

/** A removed/renamed path → where it should go now (editable in the dashboard: "تحويلات الروابط القديمة"). */
export function findRedirect(pathname: string): string | null {
  seed();
  const r = db().prepare("SELECT to_path FROM redirects WHERE from_path = ? AND published = 1 AND deleted_at IS NULL").get(pathname) as { to_path: string } | undefined;
  return r?.to_path ?? null;
}
