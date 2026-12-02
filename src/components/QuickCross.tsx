import { money, type Product } from "@/data/products";
import { uiText } from "@/lib/ui-text";

export default function QuickCross({ item, use }: { item: Product; use: string }) {
  const v = item.variants[0];
  const title = item.title.split(" — ")[0];
  return (
    <article className="ic-quick-cross">
      <a className="ic-quick-cross__photo" href={`/products/${item.handle}`} aria-label={title}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.image} alt={title} loading="lazy" />
      </a>
      <div className="ic-quick-cross__body">
        <p className="ic-quick-cross__use">{use}</p>
        <h3><a href={`/products/${item.handle}`}>{title}</a></h3>
        <p className="ic-quick-cross__size">{v.options[0]}</p>
        <strong className="ic-quick-cross__price">{money(v.price)}</strong>
      </div>
      <form className="ic-quick-cross__form">
        <button type="button" className="ic-quick-cross__add"><span>{uiText("shop.add_to_cart")}</span><span aria-hidden="true">＋</span></button>
      </form>
    </article>
  );
}
