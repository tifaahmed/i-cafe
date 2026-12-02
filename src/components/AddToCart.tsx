"use client";
import { useState } from "react";
import { addToCart } from "@/lib/cart";
import { useT } from "@/components/UiText";
export default function AddToCart({ line, disabled }: { line: { id: number; handle: string; title: string; image: string; price: number }; disabled?: boolean }) {
  const t = useT();
  const [done, setDone] = useState(false);
  return (
    <button className="ic-button" disabled={disabled} onClick={() => { addToCart(line); setDone(true); setTimeout(() => setDone(false), 1500); }}>
      {disabled ? t("shop.unavailable") : done ? t("shop.added") : t("shop.add_to_cart")}
    </button>
  );
}
