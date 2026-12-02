"use client";
import { useSyncExternalStore } from "react";

// The cart lives only in the visitor's browser (localStorage) — never in a database.
// Prices stored here are for display; the real total is recomputed by ibusiness when an order is placed.
export type Line = { id: number; handle: string; title: string; image: string; price: number; qty: number };
const KEY = "icafe.cart.v1";
const EMPTY: Line[] = [];
let cache: { raw: string | null; lines: Line[] } = { raw: null, lines: EMPTY };

function read(): Line[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === cache.raw) return cache.lines;
    const parsed = raw ? (JSON.parse(raw) as Line[]) : EMPTY;
    cache = { raw, lines: Array.isArray(parsed) ? parsed : EMPTY };
    return cache.lines;
  } catch { return EMPTY; }
}
function write(lines: Line[]) {
  localStorage.setItem(KEY, JSON.stringify(lines));
  window.dispatchEvent(new Event("icafe-cart"));
}
export function addToCart(l: Omit<Line, "qty">, qty = 1) {
  const cur = read();
  const hit = cur.find((x) => x.id === l.id);
  write(hit ? cur.map((x) => (x.id === l.id ? { ...x, qty: Math.min(99, x.qty + qty) } : x)) : [...cur, { ...l, qty }]);
}
export const setQty = (id: number, qty: number) => write(read().flatMap((x) => (x.id !== id ? [x] : qty <= 0 ? [] : [{ ...x, qty: Math.min(99, qty) }])));
export const clearCart = () => write([]);
const subscribe = (cb: () => void) => {
  window.addEventListener("icafe-cart", cb); window.addEventListener("storage", cb);
  return () => { window.removeEventListener("icafe-cart", cb); window.removeEventListener("storage", cb); };
};
export const useCart = () => useSyncExternalStore(subscribe, read, () => EMPTY);
