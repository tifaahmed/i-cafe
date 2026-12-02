import { notFound, permanentRedirect } from "next/navigation";
import { getProducts } from "@/lib/catalog";
import { findRedirect } from "@/lib/content";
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
    <main className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60, display: "grid", gap: "2rem", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={p.image} alt={p.title} style={{ width: "100%", borderRadius: 16 }} />
      <div>
        <h1>{p.title}</h1>
        <p style={{ fontSize: "1.4rem" }}>{money(p.variants[0].price)}</p>
        <p>{p.summary}</p>
        <div style={{ whiteSpace: "pre-line" }}>{p.description}</div>
        <p style={{ opacity: .7 }}>الطلب أونلاين قريبًا — تواصل معنا لطلب المنتج.</p>
      </div>
    </main>
  );
}
