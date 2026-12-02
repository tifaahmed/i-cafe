import { money } from "@/data/products";
import type { CatalogProduct } from "@/lib/catalog";
import { uiText } from "@/lib/ui-text";

export default function ProductGrid({ items }: { items: CatalogProduct[] }) {
  if (!items.length) return <p style={{ padding: "2rem 0" }}>{uiText("grid.empty")}</p>;
  return (
    <ul style={{ listStyle: "none", padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: "1.25rem" }}>
      {items.map((p) => (
        <li key={p.id}>
          <a href={`/products/${p.handle}`} style={{ display: "block", textDecoration: "none", color: "inherit" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.image} alt={p.title} loading="lazy" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 12 }} />
            <h3 style={{ margin: ".6rem 0 .2rem", fontSize: "1rem" }}>{p.title}</h3>
            <span>{money(p.variants[0].price)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
