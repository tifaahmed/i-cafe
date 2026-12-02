import Finder from "@/components/Finder";
import ProductsPanel from "@/components/ProductsPanel";
import Card from "@/components/Card";
import QuickCross from "@/components/QuickCross";
import Icon from "@/components/Icon";
import { getProducts, getOffers } from "@/lib/catalog";
import { money } from "@/data/products";
import { getFaq, getGroup, getServices, getTiles } from "@/lib/content";
import { uiText } from "@/lib/ui-text";

const roastTable = [["light", "home.roast_light", "home.roast_light_desc", "light-turkish-coffee-plain"], ["medium", "home.roast_medium", "home.roast_medium_desc", "medium-turkish-coffee-plain"], ["dark", "home.roast_dark", "home.roast_dark_desc", "dark-turkish-coffee-plain"]];

export default function Home() {
  const hero = getGroup("hero");
  const banner = getGroup("banner");
  const brew = getGroup("brewing");
  const sec = getGroup("sections");
  const tiles = getTiles();
  const faq = getFaq();
  const services = getServices();
  const catalog = getProducts();
  const offers = getOffers();
  const bySlug = (h: string) => catalog.find((p) => p.handle === h);
  const finderHandles = ["light-turkish-coffee-plain", "medium-turkish-coffee-plain", "dark-turkish-coffee-plain", "light-turkish-coffee-cardamom", "medium-turkish-coffee-spiced", "dark-turkish-coffee-spiced"];
  const hasFinder = finderHandles.every(bySlug);
  const pair = [bySlug("cocoa-powder"), bySlug("instant-coffee")].filter(Boolean) as typeof catalog;
  const best = catalog.slice(0, 4);
  return (
    <>
      {/* hero */}
      <section className="ic-panel ic-panel--hero section-allow-transparent">
        <div className="ic-hero">
          <picture>
            <source media="(max-width: 767px)" srcSet={hero.image_mobile} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ic-hero__image" src={hero.image_desktop} alt="" fetchPriority="high" />
          </picture>
          <div className="ic-wrap ic-hero__wrap"><div className="ic-hero__copy">
            <h1>{hero.heading}</h1>
            <div className="ic-prose"><p>{hero.text}</p></div>
            <div className="ic-hero__actions">
              <a className="ic-button" href={hero.button_href}>{hero.button_label}</a>
              <a className="ic-hero__secondary" href={hero.secondary_href}>{hero.secondary_label} </a>
            </div>
            <small className="ic-hero__note">{hero.note}</small>
          </div></div>
        </div>
      </section>

      {/* categories */}
      <section className="ic-panel ic-editorial ic-editorial--collections"><div className="ic-wrap ic-space">
        <div className="ic-section-head"><h2>{sec.tiles_heading}</h2></div>
        <nav className="ic-collection-grid" aria-label={sec.tiles_heading}>
          {tiles.map((t, i) => (
            <a key={t.id} className={`ic-collection-tile ic-collection-tile--${i + 1} ic-collection-tile--photo`} href={t.href}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ic-collection-tile__image" src={t.image} alt="" loading="lazy" />
              <div className="ic-collection-tile__copy"><h3>{t.title}</h3><p>{t.text}</p></div>
            </a>
          ))}
        </nav>
      </div></section>

      {hasFinder && <Finder products={catalog} heading={uiText("finder.title")} text={uiText("finder.text")} />}

      {catalog.length > 0 && <ProductsPanel heading={sec.products_heading} text={`<p>${sec.products_text}</p>`} items={catalog} buttonLabel={uiText("home.shop_all")} buttonHref="/collections/all" />}

      {/* turkish banner */}
      <section className="ic-panel ic-turkish-banner" aria-labelledby="ic-turkish-title">
        <picture>
          <source media="(max-width: 767px)" srcSet={banner.image_mobile} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ic-turkish-banner__image" src={banner.image_desktop} alt="" loading="lazy" />
        </picture>
        <div className="ic-wrap ic-turkish-banner__wrap"><div className="ic-turkish-banner__copy">
          <h2 id="ic-turkish-title">{banner.heading}</h2>
          <div className="ic-prose"><p>{banner.text}</p></div>
          <ul className="ic-turkish-banner__facts" role="list">
            <li><Icon name="bean" /><span>{banner.fact1}</span></li>
            <li><Icon name="cup" /><span>{banner.fact2}</span></li>
            <li><Icon name="bean" /><span>{banner.fact3}</span></li>
          </ul>
          <a className="ic-button" href={banner.button_href}>{banner.button_label}</a>
        </div></div>
      </section>

      {/* features */}
      <section className="ic-panel ic-editorial ic-editorial--features"><div className="ic-wrap ic-space">
        <div className="ic-feature-layout">
          <div className="ic-feature-layout__copy">
            <span className="ic-eyebrow"></span>
            <p className="ic-prose">{sec.features_text}</p>
            <div className="ic-roast-table"><h3>{uiText("home.roast_levels")}</h3><div className="ic-roast-table__grid">
              {roastTable.map(([k, t, d, h]) => (
                <a key={k} href={`/products/${h}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="ic-roast-photo" src={`/images/shop/icafe-roast-${k}.png`} alt="" loading="lazy" />
                  <strong>{uiText(t)}</strong><small>{uiText(d)}</small>
                </a>
              ))}
            </div></div>
            <div className="ic-feature-blends">
              <div><h3>{uiText("home.plain")}</h3><p>{uiText("home.plain_desc")}</p></div>
              <div><h3>{uiText("home.spiced")}</h3><p>{uiText("home.spiced_desc")}</p></div>
            </div>
            <a className="ic-text-link" href="/pages/coffee-guide">{uiText("home.coffee_guide")}</a>
          </div>
          <div className="ic-feature-layout__media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/shop/icafe-editorial-grind-2026.png" alt={uiText("home.grind_alt")} loading="lazy" />
            <div><span>{uiText("home.grind")}</span><p>{uiText("home.grind_for")}</p></div>
          </div>
        </div>
      </div></section>

      {/* quick pair */}
      {pair.length > 0 && <section className="ic-panel ic-quick-pair"><div className="ic-wrap ic-space"><div className="ic-quick-pair__layout">
        <header>
          <h2>{uiText("home.pair_title")}</h2>
          <p className="ic-prose">{uiText("home.pair_text")}</p>
          <span className="ic-quick-pair__note">{uiText("home.pair_note")}</span>
        </header>
        <div className="ic-quick-pair__cards">
          {pair.map((p) => <QuickCross key={p.handle} item={p} use={uiText("home.pair_use")} />)}
        </div>
      </div></div></section>}

      {/* brewing */}
      <section className="ic-panel ic-editorial ic-editorial--brewing"><div className="ic-wrap ic-space">
        <div className="ic-brewing">
          <div className="ic-brewing__copy">
            <h2>{brew.heading}</h2>
            <p className="ic-prose">{brew.text}</p>
            <nav className="ic-story-links" aria-label={uiText("home.discover_coffee")}>
              <a href={brew.link1_href}><span><strong>{brew.link1_title}</strong><small>{brew.link1_text}</small></span></a>
              <a href={brew.link2_href}><span><strong>{brew.link2_title}</strong><small>{brew.link2_text}</small></span></a>
            </nav>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ic-brewing__image" src={brew.image} alt="" loading="lazy" />
        </div>
      </div></section>

      {/* bestsellers */}
      {best.length > 0 && <section className="ic-panel ic-discovery ic-discovery--bestsellers"><div className="ic-wrap ic-space">
        <header className="ic-section-head"><div>
          <h2>{sec.picks_heading}</h2>
          <p className="ic-prose">{sec.picks_text}</p>
        </div></header>
        <div className="ic-discovery__track">{best.map((p) => <Card key={p.handle} item={p} />)}</div>
      </div></section>}


      {/* offers (from ibusiness_medical, only items ticked "Show on the iCafe site") */}
      {offers.length > 0 && (
        <section className="ic-panel ic-discovery ic-offers"><div className="ic-wrap ic-space">
          <header className="ic-section-head"><div><h2>{sec.offers_heading}</h2></div></header>
          <div className="ic-discovery__track">
            {offers.map((o) => (
              <article key={o.id} className="ic-card ic-atelier">
                <div className="ic-atelier__gallery"><a className="ic-card__media ic-atelier__media" href={`/offers/${o.slug}`} aria-label={o.title}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="ic-card__image ic-atelier__image" src={o.image ?? ""} alt={o.title} loading="lazy" />
                </a></div>
                <div className="ic-atelier__purchase"><header className="ic-atelier__heading">
                  <div className="ic-atelier__copy"><h3><a href={`/offers/${o.slug}`}>{o.title}</a></h3><p>{o.place ?? o.text}</p></div>
                  <div className="ic-atelier__buyline"><p className="ic-atelier__price">{o.price != null ? money(o.price) : ""}</p></div>
                </header></div>
              </article>
            ))}
          </div>
        </div></section>
      )}

      {/* services */}
      <section className="ic-panel ic-editorial ic-editorial--services"><div className="ic-wrap ic-space">
        <nav className="ic-service-links" aria-label={uiText("home.services_label")}>
          {services.map((x) => (
            <a key={x.id} href={x.href}><Icon name={x.icon} /><span><strong>{x.title}</strong><small>{x.text}</small></span></a>
          ))}
        </nav>
      </div></section>

      {/* faq */}
      <section className="ic-panel ic-panel--faq"><div className="ic-wrap ic-space ic-faq">
        <div><h2>{sec.faq_heading}</h2></div>
        <div>{faq.map((f) => (
          <details key={f.id}><summary>{f.question}<span aria-hidden="true">＋</span></summary><div className="ic-prose"><p>{f.answer}</p></div></details>
        ))}</div>
      </div></section>
    </>
  );
}
