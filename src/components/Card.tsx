"use client";
import { useState } from "react";
import { addToCart } from "@/lib/cart";
import { money, optionValues, type Product } from "@/data/products";
import { useT } from "@/components/UiText";

export default function Card({ item }: { item: Product }) {
  const t = useT();
  const first = item.variants.find((v) => v.available) ?? item.variants[0];
  const [sel, setSel] = useState<string[]>(first.options);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const variant = item.variants.find((v) => v.options.join("|") === sel.join("|")) ?? first;
  const price = variant.price;
  const weights = optionValues(item, 0);
  const blends = item.variants[0].options.length > 1 ? optionValues(item, 1) : null;
  const pick = (i: number, val: string) => {
    const next = [...sel];
    next[i] = val;
    const ok = item.variants.find((v) => v.options.join("|") === next.join("|"));
    setSel(ok ? next : item.variants.find((v) => v.options[i] === val)!.options);
  };
  return (
    <article className="ic-card ic-atelier" data-ic-group={item.group} data-ic-category={item.category}>
      <div className="ic-atelier__gallery">
        <a className="ic-card__media ic-atelier__media" href={`/products/${item.handle}`} aria-label={item.title}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ic-card__image ic-atelier__image" src={`${item.image}`} alt={item.title} loading="lazy" />
        </a>
      </div>
      <div className="ic-atelier__purchase">
        <form
          className="ic-atelier__form"
          onSubmit={(e) => {
            e.preventDefault();
            const id = (item as { id?: number }).id;
            if (id) addToCart({ id, handle: item.handle, title: item.title, image: item.image, price }, qty);
            setAdded(true);
            setTimeout(() => setAdded(false), 1500);
          }}
        >
          <div className={`ic-atelier__config${!blends ? " ic-atelier__config--single" : ""}`}>
            {weights.length > 1 && (
              <fieldset className="ic-atelier__weights">
                <legend>{t("card.weight")}</legend>
                <div className="ic-atelier__weight-values">
                  {weights.map((w) => (
                    <label key={w}>
                      <input type="radio" name={`w-${item.handle}`} checked={sel[0] === w} onChange={() => pick(0, w)} />
                      <span>{w}</span>
                      <i aria-hidden="true" />
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            {blends && (
              <label className="ic-atelier__blend">
                <span>{t("card.blend")}</span>
                <span className="ic-atelier__select">
                  <select value={sel[1]} onChange={(e) => pick(1, e.target.value)} aria-label={t("card.blend")}>
                    {blends.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m4 6 4 4 4-4" /></svg>
                </span>
              </label>
            )}
          </div>
          <header className="ic-atelier__heading">
            <div className="ic-atelier__copy">
              <h3><a href={`/products/${item.handle}`}>{item.title.split(" — ")[0]}</a></h3>
              <p>{item.summary}</p>
            </div>
            <div className="ic-atelier__buyline">
              <p className="ic-atelier__price" aria-live="polite">{money(price)}</p>
              <div className="ic-atelier__quantity" dir="ltr">
                <button type="button" aria-label={t("shop.decrease")} onClick={() => setQty(Math.max(1, qty - 1))}><span aria-hidden="true">−</span></button>
                <input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} inputMode="numeric" aria-label={t("card.qty_for", { title: item.title })} />
                <button type="button" aria-label={t("shop.increase")} onClick={() => setQty(qty + 1)}><span aria-hidden="true">+</span></button>
              </div>
            </div>
          </header>
          <div className="ic-atelier__footer">
            <button type="submit" className="ic-atelier__add"><span>{added ? t("shop.added") : t("shop.add_to_cart")}</span></button>
          </div>
        </form>
      </div>
    </article>
  );
}
