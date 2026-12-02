import { getProducts } from "@/lib/catalog";
import ProductGrid from "@/components/ProductGrid";
import { uiText } from "@/lib/ui-text";

export const dynamic = "force-dynamic";
export default async function Search({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 80).toLowerCase();
  const items = q ? getProducts().filter((p) => `${p.title} ${p.summary} ${p.description}`.toLowerCase().includes(q)) : [];
  return (
    <div className="ic-wrap" style={{ paddingTop: 120, paddingBottom: 60 }}>
      <h1>{uiText("search.title")}</h1>
      <form action="/search"><input name="q" defaultValue={q} placeholder={uiText("search.placeholder")} style={{ padding: ".6rem", width: "min(100%,420px)" }} /> <button>{uiText("search.button")}</button></form>
      {q && <ProductGrid items={items} />}
    </div>
  );
}
