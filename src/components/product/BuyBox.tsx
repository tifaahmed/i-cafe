"use client";
import { useState } from "react";
import { addToCart, useCart } from "@/lib/cart";

export type BuyLine = { id: number; handle: string; title: string; image: string; price: number };

export default function BuyBox({ line, purchasable, children }: { line: BuyLine; purchasable: boolean; children?: React.ReactNode }) {
  const [qty, setQty] = useState(1);
  const [done, setDone] = useState(false);
  const inCart = useCart().reduce((s, l) => s + l.qty, 0);
  const add = () => { addToCart(line, qty); setDone(true); setTimeout(() => setDone(false), 1800); };
  if (!purchasable) return <p className="pp-soldout">المنتج ده غير متاح للطلب حاليًا.</p>;
  return (
    <div className="pp-buy">
      <div className="pp-qty" role="group" aria-label="الكمية">
        <button type="button" aria-label="تقليل" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
        <output aria-live="polite">{qty}</output>
        <button type="button" aria-label="زيادة" onClick={() => setQty(Math.min(99, qty + 1))}>+</button>
      </div>
      <button type="button" className="pp-add" onClick={add}>{done ? "تمت الإضافة ✓" : "اضف الى سلتك"}</button>
      {inCart > 0 && <a className="pp-cartlink" href="/cart">عرض السلة ({inCart})</a>}
      {children}
    </div>
  );
}
