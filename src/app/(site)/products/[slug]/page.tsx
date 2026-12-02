import { notFound, permanentRedirect } from "next/navigation";
import { getProducts } from "@/lib/catalog";
import { findRedirect } from "@/lib/content";
import AddToCart from "@/components/AddToCart";
import { money } from "@/data/products";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export default async function ProductPage({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const p = getProducts().find((x) => x.handle === slug);
  if (!p) {
    const to = findRedirect(`/products/${slug}`);
    if (to) permanentRedirect(to);
    notFound();
  }
  return (
    <div className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60, display: "grid", gap: "2rem", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.image} alt={p.title} style={{ width: "100%", borderRadius: 16 }} />
      <div>
        <h1>{p.title}</h1>
        <p style={{ fontSize: "1.4rem", marginBottom: 0 }}>{money(p.variants[0].price)}</p>
        {p.memberPrice != null && <p style={{ marginTop: ".2rem", color: "#8a4b2a" }}>سعر حامل كارت ديلر: <b>{money(p.memberPrice)}</b></p>}
        <p>{p.summary}</p>
        <div style={{ whiteSpace: "pre-line" }}>{p.description}</div>
        <AddToCart disabled={!p.variants[0].available} line={{ id: p.id, handle: p.handle, title: p.title, image: p.image, price: p.variants[0].price }} />
      </div>
    </div>
  );
}
