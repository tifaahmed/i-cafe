import { notFound, permanentRedirect } from "next/navigation";
import { getCategories, getProducts } from "@/lib/catalog";
import { findRedirect } from "@/lib/content";
import ProductGrid from "@/components/ProductGrid";
import { uiText } from "@/lib/ui-text";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ handle: string }> };

export default async function Collection({ params }: Props) {
  const handle = decodeURIComponent((await params).handle);
  const all = getProducts();
  if (handle !== "all") {
    const cat = getCategories().find((c) => c.slug === handle); // only categories ticked "show on iCafe"
    const type = cat ? all.filter((p) => p.typeSlug === handle) : [];
    if (!cat) {
      const to = findRedirect(`/collections/${handle}`);
      if (to && to !== `/collections/${handle}`) permanentRedirect(to);
      notFound();
    }
    return <Wrap title={cat!.title} active={handle}><ProductGrid items={type} /></Wrap>;
  }
  return <Wrap title={uiText("collection.all_products")} active="all"><ProductGrid items={all} /></Wrap>;
}
const Wrap = ({ title, active, children }: { title: string; active: string; children: React.ReactNode }) => (
  <div className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60 }}>
    <h1>{title}</h1>
    <nav aria-label={uiText("collection.sections")} style={{ display: "flex", flexWrap: "wrap", gap: ".5rem", margin: "1rem 0" }}>
      {[{ slug: "all", title: uiText("collection.all"), count: -1 }, ...getCategories()].map((c) => (
        <a key={c.slug} href={`/collections/${c.slug}`} aria-current={c.slug === active ? "page" : undefined} style={{ padding: ".35rem .9rem", borderRadius: 999, border: "1px solid #8a4b2a", textDecoration: "none", background: c.slug === active ? "#8a4b2a" : "transparent", color: c.slug === active ? "#fff" : "inherit" }}>
          {c.title}{c.count >= 0 ? ` (${c.count})` : ""}
        </a>
      ))}
    </nav>
    {children}
  </div>
);
