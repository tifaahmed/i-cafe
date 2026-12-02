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
