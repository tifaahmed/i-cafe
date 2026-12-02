import { db } from "./db";
import type { Product } from "@/data/products";

type L = Record<string, string> | string | null | undefined;
const pick = (v: L, lang = "ar") => (typeof v === "string" ? v : v?.[lang] || v?.ar || v?.en || "");
const strip = (h: string) => h.replace(/<[^>]*>/g, " ").replace(/[*_`#>]/g, "").replace(/\s+/g, " ").trim();

export type CatalogProduct = Product & { memberPrice: number | null; id: number; description: string; productType: string; typeSlug: string; mediaGallery: string[] };
export type CatalogOffer = { id: number; slug: string; title: string; text: string; price: number | null; oldPrice: number | null; image: string | null; place: string | null; phone: string | null };

const media = (f: string | null | undefined) => (f ? `/media/ext/${f}` : "/images/shop/icafe-logo-transparent.png");

/** Products ibusiness_medical exposes for this site, read from the local copy (no network). */
export function getProducts(lang = "ar"): CatalogProduct[] {
  const rows = db().prepare("SELECT data, image_local, gallery_local FROM ext_products WHERE removed_at IS NULL ORDER BY id").all() as { data: string; image_local: string | null; gallery_local: string | null }[];
  return rows.map((r) => {
    const p = JSON.parse(r.data);
    // ibusiness: new_price is what a card holder pays; old_price (when higher) is the regular price everyone else pays.
    const newP = p.new_price == null ? null : Number(p.new_price), oldP = p.old_price == null ? null : Number(p.old_price);
    const regular = oldP != null && newP != null && oldP > newP ? oldP : (newP ?? oldP ?? Number(p.price ?? 0));
    const price = regular;
    const memberPrice = newP != null && newP < regular ? newP : null;
    const type = p.product_type ? pick(p.product_type.name, lang) : "";
    return {
      id: p.id,
      memberPrice,
      handle: p.slug,
      title: pick(p.name, lang),
      category: "other" as unknown as Product["category"],
      group: "other",
      summary: pick(p.short_subject, lang),
      description: pick(p.description, lang),
      image: media(r.image_local),
      mediaGallery: (JSON.parse(r.gallery_local || "[]") as string[]).map(media),
      productType: type,
      typeSlug: p.product_type?.slug ?? "",
      variants: [{ options: [], price, available: p.is_purchasable !== false }],
    };
  });
}

export function getOffers(lang = "ar"): CatalogOffer[] {
  const rows = db().prepare("SELECT data, image_local FROM ext_offers WHERE removed_at IS NULL ORDER BY id DESC").all() as { data: string; image_local: string | null }[];
  return rows.map((r) => {
    const o = JSON.parse(r.data);
    return {
      id: o.id,
      slug: o.slug,
      title: pick(o.title, lang),
      text: strip(pick(o.short_description, lang) || pick(o.full_description, lang)),
      price: o.price == null ? null : Number(o.price),
      oldPrice: o.old_price == null ? null : Number(o.old_price),
      image: media(r.image_local),
      place: o.offerable_name ? pick(o.offerable_name as L, lang) : null,
      phone: o.phone ?? null,
    };
  });
}

export type CatalogCategory = { id: number; slug: string; title: string; count: number };
/** Categories ticked "Show on iCafe" in ibusiness, with how many of the shown products are in each. */
export function getCategories(lang = "ar"): CatalogCategory[] {
  const rows = db().prepare("SELECT data FROM ext_categories WHERE removed_at IS NULL ORDER BY id").all() as { data: string }[];
  const products = getProducts(lang);
  return rows.map((r) => {
    const c = JSON.parse(r.data);
    return { id: c.id, slug: c.slug, title: pick(c.name, lang), count: products.filter((p) => p.typeSlug === c.slug).length };
  });
}

// ---- one product with everything ibusiness holds about it ------------------------------------------
type LM = Record<string, string> | null | undefined;
export type ProductFull = {
  id: number; slug: string;
  name: { ar: string; en: string }; subject: { ar: string; en: string };
  description: { ar: string; en: string };
  regular: number; memberPrice: number | null; discountPct: number | null;
  purchasable: boolean; images: string[];
  type: { name: string; slug: string } | null; store: string | null;
  tags: { name: string; icon: string | null; color: string | null }[];
  points: { payable: boolean; max: number | null }; wallet: boolean;
  banner: { text: string; color: string; bg: string; shadow: string } | null;
  meta: { title: string; description: string; keywords: string; canonical: string | null };
  createdAt: string | null; updatedAt: string | null;
};
const both = (v: LM) => ({ ar: v?.ar ?? "", en: v?.en ?? "" });

export function getProductFull(slug: string): ProductFull | null {
  const r = db().prepare("SELECT data, image_local, gallery_local FROM ext_products WHERE slug = ? AND removed_at IS NULL").get(slug) as { data: string; image_local: string | null; gallery_local: string | null } | undefined;
  if (!r) return null;
  const p = JSON.parse(r.data);
  const newP = p.new_price == null ? null : Number(p.new_price), oldP = p.old_price == null ? null : Number(p.old_price);
  const regular = oldP != null && newP != null && oldP > newP ? oldP : (newP ?? oldP ?? 0);
  const memberPrice = newP != null && newP < regular ? newP : null;
  const files = [r.image_local, ...(JSON.parse(r.gallery_local || "[]") as string[])].filter((x): x is string => !!x);
  const images = [...new Set(files)].map(media);
  const b = p.banner_config;
  return {
    id: p.id, slug: p.slug, name: both(p.name), subject: both(p.short_subject), description: both(p.description),
    regular, memberPrice, discountPct: memberPrice ? Math.round((1 - memberPrice / regular) * 100) : null,
    purchasable: p.is_purchasable !== false, images: images.length ? images : [media(null)],
    type: p.product_type ? { name: pick(p.product_type.name), slug: p.product_type.slug } : null,
    store: p.store ? pick(p.store.name) : null,
    tags: (p.tags ?? []).map((t: { name: L; icon?: string; color?: string }) => ({ name: pick(t.name), icon: t.icon ?? null, color: t.color ?? null })),
    points: { payable: !!p.points_payable, max: p.points_max ?? null }, wallet: !!p.wallet_payable,
    banner: b?.enabled ? { text: b.message_ar || b.message_en || "", color: b.text_color || "#fff", bg: b.bg_color || "#8a4b2a", shadow: b.shadow_color || "transparent" } : null,
    meta: { title: pick(p.meta_title), description: pick(p.meta_description), keywords: pick(p.meta_keywords), canonical: p.canonical_url ?? null },
    createdAt: p.created_at ?? null, updatedAt: p.updated_at ?? null,
  };
}
