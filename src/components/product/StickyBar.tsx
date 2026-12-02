"use client";
import { useEffect, useState } from "react";
import { addToCart } from "@/lib/cart";
import type { BuyLine } from "./BuyBox";
import { useT } from "@/components/UiText";

/** Phone only: price + add-to-cart pinned to the bottom once the main buy box has scrolled away. */
export default function StickyBar({ line, label }: { line: BuyLine; label: string }) {
  const t = useT();
  const [show, setShow] = useState(false);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const el = document.querySelector(".pp-buy");
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className={`pp-sticky${show ? " on" : ""}`} aria-hidden={!show}>
      <div><small>{line.title.slice(0, 38)}</small><b>{label}</b></div>
      <button type="button" tabIndex={show ? 0 : -1} onClick={() => { addToCart(line, 1); setDone(true); setTimeout(() => setDone(false), 1500); }}>{done ? "✓" : t("sticky.add")}</button>
    </div>
  );
}
