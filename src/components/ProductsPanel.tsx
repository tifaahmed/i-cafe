"use client";
import { useRef, useState } from "react";
import Card from "./Card";
import type { Product } from "@/data/products";
import { useT } from "@/components/UiText";

type Item = Product & { productType?: string };

export default function ProductsPanel(p: { heading: string; text: string; items: Item[]; buttonLabel: string; buttonHref: string }) {
  const t = useT();
  const [f, setF] = useState<string>("all");
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * -380, behavior: "smooth" }); // RTL
  const types = [...new Set(p.items.map((x) => x.productType).filter(Boolean))] as string[];
  const filters: [string, string][] = [["all", t("collection.all")], ...types.map((x): [string, string] => [x, x])];
  const items = p.items.filter((x) => f === "all" || x.productType === f);
  return (
    <section className="ic-panel ic-panel--products">
      <div className="ic-wrap ic-space">
        <div className="ic-section-head">
          <div>
            <h2>{p.heading}</h2>
            <div className="ic-prose" dangerouslySetInnerHTML={{ __html: p.text }} />
          </div>
          <div className="ic-arrows">
            <button type="button" onClick={() => scroll(-1)} aria-label={t("shop.prev")}>›</button>
            <button type="button" onClick={() => scroll(1)} aria-label={t("shop.next")}>‹</button>
          </div>
        </div>
        <div className="ic-filters" aria-label={t("panel.filter")}>
          {filters.length > 2 && filters.map(([k, l]) => (
            <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)}>{l}</button>
          ))}
        </div>
        <div className="ic-products" ref={track} tabIndex={0} role="region" aria-label={p.heading}>
          {items.map((i) => <Card key={i.handle} item={i} />)}
        </div>
        <div className="ic-center"><a className="ic-text-link" href={p.buttonHref}>{p.buttonLabel}</a></div>
      </div>
    </section>
  );
}
