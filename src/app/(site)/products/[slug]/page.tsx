import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { getProductFull, getProducts } from "@/lib/catalog";
import { findRedirect } from "@/lib/content";
import { richText } from "@/lib/markdown";
import { money } from "@/data/products";
import ProductGallery from "@/components/product/ProductGallery";
import BuyBox from "@/components/product/BuyBox";
import StickyBar from "@/components/product/StickyBar";
import ProductGrid from "@/components/ProductGrid";
import "./product.css";
import { uiText } from "@/lib/ui-text";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
const dec = (s: string) => decodeURIComponent(s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProductFull(dec((await params).slug));
  if (!p) return {};
  return {
    title: p.meta.title || `${p.name.ar} | iCafe`,
    description: p.meta.description || p.subject.ar || undefined,
    keywords: p.meta.keywords || undefined,
    alternates: p.meta.canonical ? { canonical: p.meta.canonical } : undefined,
    openGraph: { title: p.name.ar, description: p.meta.description || p.subject.ar, images: [p.images[0]] },
  };
}

const date = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" }) : null);

export default async function ProductPage({ params }: Props) {
  const slug = dec((await params).slug);
  const p = getProductFull(slug);
  if (!p) {
    const to = findRedirect(`/products/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  const pay = p.memberPrice ?? p.regular;
  const saving = p.memberPrice ? p.regular - p.memberPrice : 0;
  const line = { id: p.id, handle: p.slug, title: p.name.ar, image: p.images[0], price: p.regular };
  const all = getProducts();
  const related = [...all.filter((x) => x.typeSlug === p.type?.slug && x.id !== p.id), ...all.filter((x) => x.typeSlug !== p.type?.slug && x.id !== p.id)].slice(0, 4);
  const aboutAr = richText(p.description.ar), aboutEn = richText(p.description.en);
  const keywords = p.meta.keywords.split(/[,\u060C]/).map((k) => k.trim()).filter(Boolean);
  const facts: [string, string | null][] = [
    [uiText("product.fact_category"), p.type?.name ?? null],
    [uiText("product.fact_seller"), p.store],
    [uiText("product.fact_regular"), money(p.regular)],
    [uiText("product.fact_member"), p.memberPrice ? money(p.memberPrice) : null],
    [uiText("product.fact_saving"), saving ? `${money(saving)} (${p.discountPct}%)` : null],
    [uiText("product.fact_points"), p.points.payable ? (p.points.max ? uiText("product.available_upto", { n: p.points.max }) : uiText("product.available")) : uiText("product.unavailable")],
    [uiText("product.fact_wallet"), p.wallet ? uiText("product.available") : uiText("product.unavailable")],
    [uiText("product.fact_status"), p.purchasable ? uiText("product.orderable") : uiText("product.not_orderable")],
    [uiText("product.fact_code"), p.slug],
    [uiText("product.fact_added"), date(p.createdAt)],
    [uiText("product.fact_updated"), date(p.updatedAt)],
  ];
  const ld = { "@context": "https://schema.org", "@type": "Product", name: p.name.ar, description: p.meta.description || p.subject.ar, image: p.images, sku: p.slug, offers: { "@type": "Offer", priceCurrency: "EGP", price: p.regular, availability: p.purchasable ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } };

  return (
    <div className="pp" dir="rtl">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav className="pp-crumbs" aria-label={uiText("product.breadcrumb")}>
        <a href="/">{uiText("product.home")}</a><span>/</span><a href="/collections/all">{uiText("product.all_products")}</a>
        {p.type && <><span>/</span><a href={`/collections/${p.type.slug}`}>{p.type.name}</a></>}
      </nav>

      <section className="pp-hero">
        <ProductGallery images={p.images} name={p.name.ar} banner={p.banner} />
        <div className="pp-info">
          {p.type && <a className="pp-type" href={`/collections/${p.type.slug}`}>{p.type.name}</a>}
          <h1>{p.name.ar}</h1>
          {p.name.en && <p className="pp-en" dir="ltr" lang="en">{p.name.en}</p>}
          {p.subject.ar && <p className="pp-subject">{p.subject.ar}</p>}
          {p.tags.length > 0 && (
            <ul className="pp-tags">
              {p.tags.map((t) => <li key={t.name} style={{ ["--c" as string]: t.color ?? "#8a4b2a" }}><span aria-hidden="true">{t.icon}</span>{t.name}</li>)}
            </ul>
          )}

          <div className="pp-price">
            <div className="pp-price-main">
              <b>{money(p.regular)}</b>
              {p.discountPct && <span className="pp-off">{uiText("product.save_pct", { n: p.discountPct })}</span>}
            </div>
            {p.memberPrice && (
              <div className="pp-member">
                <span>{uiText("product.member_pays")}</span>
                <b>{money(pay)}</b>
                <small>{uiText("product.member_saving", { amount: money(saving) })}</small>
              </div>
            )}
          </div>

          <BuyBox line={line} purchasable={p.purchasable}>
            <ul className="pp-perks">
              <li>{uiText("product.perk_shipping")}</li>
              <li>{uiText("product.perk_cod")}</li>
              {p.points.payable && <li>{uiText("product.perk_points")}{p.points.max ? uiText("product.perk_points_max", { n: p.points.max }) : ""}</li>}
              {p.wallet && <li>{uiText("product.perk_wallet")}</li>}
            </ul>
          </BuyBox>
        </div>
      </section>

      {(aboutAr || aboutEn) && (
        <section className="pp-card pp-about">
          <h2>{uiText("product.about")}</h2>
          {aboutAr && <div className="pp-prose" dangerouslySetInnerHTML={{ __html: aboutAr }} />}
          {aboutEn && (
            <details className="pp-en-box">
              <summary>English version</summary>
              <div className="pp-prose" dir="ltr" lang="en" dangerouslySetInnerHTML={{ __html: aboutEn }} />
            </details>
          )}
        </section>
      )}

      <section className="pp-card">
        <h2>{uiText("product.details")}</h2>
        <dl className="pp-facts">
          {facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {keywords.length > 0 && <><h3>{uiText("product.keywords")}</h3><ul className="pp-kw">{keywords.map((k) => <li key={k}><a href={`/search?q=${encodeURIComponent(k)}`}>{k}</a></li>)}</ul></>}
      </section>

      {related.length > 0 && (
        <section className="pp-related">
          <h2>{uiText("product.related")}</h2>
          <ProductGrid items={related} />
        </section>
      )}
      {p.purchasable && <StickyBar line={line} label={money(pay)} />}
    </div>
  );
}
