import { getProducts } from "@/lib/catalog";
import ProductGrid from "@/components/ProductGrid";

export const dynamic = "force-dynamic";
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 80).toLowerCase();
  const items = q ? getProducts().filter((p) => `${p.title} ${p.summary} ${p.description}`.toLowerCase().includes(q)) : [];
  return (
    <main className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60 }}>
      <h1>بحث</h1>
      <form action="/search"><input name="q" defaultValue={q} placeholder="ابحث عن منتج" style={{ padding: ".6rem", width: "min(100%,420px)" }} /> <button>بحث</button></form>
      {q && <ProductGrid items={items} />}
    </main>
  );
}
