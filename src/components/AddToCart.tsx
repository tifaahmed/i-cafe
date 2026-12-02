"use client";
import { useState } from "react";
import { addToCart } from "@/lib/cart";
export default function AddToCart({ line, disabled }: { line: { id: number; handle: string; title: string; image: string; price: number }; disabled?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <button className="ic-button" disabled={disabled} onClick={() => { addToCart(line); setDone(true); setTimeout(() => setDone(false), 1500); }}>
      {disabled ? "غير متاح حاليًا" : done ? "تمت الإضافة ✓" : "اضف الى سلتك"}
    </button>
  );
}
