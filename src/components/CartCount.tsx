"use client";
import { useCart } from "@/lib/cart";
import { useT } from "@/components/UiText";
export default function CartCount() {
  const t = useT();
  const n = useCart().reduce((s, l) => s + l.qty, 0);
  return n ? <span aria-label={t("shop.in_cart", { n })} style={{ position: "absolute", top: -6, insetInlineEnd: -8, background: "#8a4b2a", color: "#fff", borderRadius: 999, fontSize: 11, minWidth: 17, height: 17, display: "grid", placeItems: "center", padding: "0 4px" }}>{n}</span> : null;
}
