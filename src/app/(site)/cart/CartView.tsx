"use client";
import { clearCart, setQty, useCart } from "@/lib/cart";
import { useT } from "@/components/UiText";
import { money } from "@/data/products";

export default function CartView() {
  const t = useT();
  const lines = useCart();
  if (!lines.length) return <><p>{t("cart.empty")}</p><a href="/collections/all">{t("cart.browse")}</a></>;
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  return (
    <div>
      {lines.map((l) => (
        <div key={l.id} style={{ display: "flex", gap: "1rem", alignItems: "center", padding: ".8rem 0", borderBottom: "1px solid #e5d9cc" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={l.image} alt="" width={72} height={72} style={{ objectFit: "cover", borderRadius: 8 }} />
          <a href={`/products/${l.handle}`} style={{ flex: 1 }}>{l.title}</a>
          <span>
            <button aria-label={t("cart.decrease")} onClick={() => setQty(l.id, l.qty - 1)}>−</button>
            <b style={{ margin: "0 .6rem" }}>{l.qty}</b>
            <button aria-label={t("cart.increase")} onClick={() => setQty(l.id, l.qty + 1)}>+</button>
          </span>
          <span style={{ minWidth: 90, textAlign: "end" }}>{money(l.price * l.qty)}</span>
          <button aria-label={t("cart.remove")} onClick={() => setQty(l.id, 0)}>✕</button>
        </div>
      ))}
      <p style={{ fontSize: "1.2rem", marginTop: "1rem" }}>{t("cart.total")} <b>{money(total)}</b> <small>{t("cart.shipping_at_order")}</small></p>
      <button onClick={clearCart}>{t("cart.clear")}</button>
      <a className="ic-button" href="/checkout" style={{ display: "inline-block", marginInlineStart: ".6rem" }}>{t("cart.checkout")}</a>
    </div>
  );
}
