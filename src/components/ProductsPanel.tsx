"use client";
import { useRef, useState } from "react";
import Card from "./Card";
import { byHandle } from "@/data/products";

const filters = [["all", "الكل"], ["turkish", "البن التركي"], ["espresso", "الإسبريسو"], ["instant", "سريعة الذوبان"], ["cocoa", "الكاكاو"]] as const;

export default function ProductsPanel(p: { heading: string; text: string; handles: string[]; buttonLabel: string; buttonHref: string }) {
  const [f, setF] = useState<string>("all");
  const track = useRef<HTMLDivElement>(null);
  const scroll = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * -380, behavior: "smooth" }); // RTL
  const items = p.handles.map(byHandle).filter((x) => f === "all" || x.category === f);
  return (
    <section className="ic-panel ic-panel--products">
      <div className="ic-wrap ic-space">
        <div className="ic-section-head">
          <div>
            <h2>{p.heading}</h2>
            <div className="ic-prose" dangerouslySetInnerHTML={{ __html: p.text }} />
          </div>
          <div className="ic-arrows">
            <button type="button" onClick={() => scroll(-1)} aria-label="السابق">›</button>
            <button type="button" onClick={() => scroll(1)} aria-label="التالي">‹</button>
          </div>
        </div>
        <div className="ic-filters" aria-label="تصفية المنتجات">
          {filters.map(([k, l]) => (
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
