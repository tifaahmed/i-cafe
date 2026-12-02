"use client";
import { useCart } from "@/lib/cart";
export default function CartCount() {
  const n = useCart().reduce((s, l) => s + l.qty, 0);
  return n ? <span aria-label={`${n} في السلة`} style={{ position: "absolute", top: -6, insetInlineEnd: -8, background: "#8a4b2a", color: "#fff", borderRadius: 999, fontSize: 11, minWidth: 17, height: 17, display: "grid", placeItems: "center", padding: "0 4px" }}>{n}</span> : null;
}
