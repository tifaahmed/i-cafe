import Finder from "@/components/Finder";
import ProductsPanel from "@/components/ProductsPanel";
import Card from "@/components/Card";
import QuickCross from "@/components/QuickCross";
import Icon from "@/components/Icon";
import { getProducts, getOffers } from "@/lib/catalog";
import { money } from "@/data/products";

const collections = [
  ["البن التركي", "/collections/frontpage", "/images/shop/icafe-editorial-brewing-2026.png", "سادة أو محوج، بدرجة التحميص اللي تحبها."],
  ["اسبرسو", "/collections/اسبرسو", "/images/shop/icafe-editorial-espresso-2026.png", "100% أرابيكا، لفنجان مركز."],
  ["قهوة سريعة التحضير", "/collections/قهوة-سريعة-التحضير", "/images/shop/icafe-editorial-instant-2026.png", "قهوتك السريعة، من غير ماكينة."],
  ["كاكو", "/collections/كاكو", "/images/shop/icafe-editorial-cocoa-2026.png", "للمشروبات ووصفات البيت."],
];
const faq = [
  ["الشحن بياخد وقت قد إيه؟", "مدة التوصيل التقديرية من يومين إلى 5 أيام عمل، وفقًا لسياسة الشحن. قيمة الشحن النهائية بتظهر قبل تأكيد الطلب."],
  ["أقدر أدفع عند الاستلام؟", "الدفع عند الاستلام متاح، وكمان الدفع الإلكتروني عن طريق Paymob. وسائل الدفع المتاحة بتظهر في خطوة الدفع."],
  ["أحافظ على البن إزاي بعد الفتح؟", "اقفل العبوة كويس واحفظها في مكان جاف وبارد، بعيد عن الشمس والحرارة والرطوبة."],
];
const roastTable = [["light", "فاتح", "طابع أخف ورائحة واضحة.", "light-turkish-coffee-plain"], ["medium", "وسط", "توازن بين الرائحة والقوام.", "medium-turkish-coffee-plain"], ["dark", "غامق", "طابع محمص أعمق.", "dark-turkish-coffee-plain"]];

export default function Home() {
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
            <source media="(max-width: 767px)" srcSet="/images/shop/icafe-hero-mobile-v2.png" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="ic-hero__image" src="/images/shop/icafe-hero-desktop-v2.png" alt="" fetchPriority="high" />
          </picture>
          <div className="ic-wrap ic-hero__wrap"><div className="ic-hero__copy">
            <h1>لكل مزاج، فنجان.</h1>
            <div className="ic-prose"><p>بن تركي سادة أو محوج، فاتح أو وسط أو غامق. اختار فنجانك على ذوقك.</p></div>
            <div className="ic-hero__actions">
              <a className="ic-button" href="/collections/all">تسوّق القهوة</a>
              <a className="ic-hero__secondary" href="#icafe-coffee-finder">ساعدني أختار </a>
            </div>
            <small className="ic-hero__note">تركي • إسبريسو • قهوة سريعة • كاكاو</small>
          </div></div>
        </div>
      </section>

      {/* categories */}
      <section className="ic-panel ic-editorial ic-editorial--collections"><div className="ic-wrap ic-space">
        <div className="ic-section-head"><h2>اكتشف مذاقك المفضل</h2></div>
        <nav className="ic-collection-grid" aria-label="اكتشف مذاقك المفضل">
          {collections.map(([t, h, img, txt], i) => (
            <a key={h} className={`ic-collection-tile ic-collection-tile--${i + 1} ic-collection-tile--photo`} href={h}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ic-collection-tile__image" src={img} alt="" loading="lazy" />
              <div className="ic-collection-tile__copy"><h3>{t}</h3><p>{txt}</p></div>
            </a>
          ))}
        </nav>
      </div></section>

      {hasFinder && <Finder products={catalog} heading="محتار تبدأ بإيه؟" text="اختار درجة التحميص، وبعدها سادة أو محوج بالحبهان. هنوصلك للبن المناسب لاختيارك." />}

      {catalog.length > 0 && <ProductsPanel heading="اكتشف قهوتك الجاية" text="<p>اختار من منتجاتنا، وضيف فنجانك الجاي لسلتك.</p>" items={catalog} buttonLabel="تسوّق كل المنتجات" buttonHref="/collections/all" />}

      {/* turkish banner */}
      <section className="ic-panel ic-turkish-banner" aria-labelledby="ic-turkish-title">
        <picture>
          <source media="(max-width: 767px)" srcSet="/images/shop/icafe-turkish-banner-mobile-v2.png" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ic-turkish-banner__image" src="/images/shop/icafe-turkish-banner-desktop-v2.png" alt="" loading="lazy" />
        </picture>
        <div className="ic-wrap ic-turkish-banner__wrap"><div className="ic-turkish-banner__copy">
          <h2 id="ic-turkish-title">ريحة تفتح النفس. وفنجان على ذوقك.</h2>
          <div className="ic-prose"><p>لذة القهوة التركية في تفاصيلها: تحميص تختاره، وتوليفة تناسب مزاجك. سادة بطعم البن الواضح، أو محوج بالحبهان لرائحة عطرية مميزة. من أول الرائحة لآخر رشفة، خلّي لحظتك بطعمك.</p></div>
          <ul className="ic-turkish-banner__facts" role="list">
            <li><Icon name="bean" /><span>3 درجات تحميص</span></li>
            <li><Icon name="cup" /><span>سادة أو محوج</span></li>
            <li><Icon name="bean" /><span>3 توليفات</span></li>
          </ul>
          <a className="ic-button" href="/collections/frontpage">اكتشف البن التركي</a>
        </div></div>
      </section>

      {/* features */}
      <section className="ic-panel ic-editorial ic-editorial--features"><div className="ic-wrap ic-space">
        <div className="ic-feature-layout">
          <div className="ic-feature-layout__copy">
            <span className="ic-eyebrow"></span>
            <p className="ic-prose">التحميص بيغيّر طابع الفنجان، والتحويجة بتضيف لمسته العطرية. اختار التفاصيل اللي تشبه ذوقك.</p>
            <div className="ic-roast-table"><h3>درجات التحميص</h3><div className="ic-roast-table__grid">
              {roastTable.map(([k, t, d, h]) => (
                <a key={k} href={`/products/${h}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="ic-roast-photo" src={`/images/shop/icafe-roast-${k}.png`} alt="" loading="lazy" />
                  <strong>{t}</strong><small>{d}</small>
                </a>
              ))}
            </div></div>
            <div className="ic-feature-blends">
              <div><h3>سادة</h3><p>استمتع بطعم البن على مزاجك.</p></div>
              <div><h3>محوج بالحبهان</h3><p>حبهان يضيف رائحة عطرية لفنجانك.</p></div>
            </div>
            <a className="ic-text-link" href="/pages/coffee-guide">دليل اختيار القهوة</a>
          </div>
          <div className="ic-feature-layout__media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/shop/icafe-editorial-grind-2026.png" alt="طحن القهوة" loading="lazy" />
            <div><span>الطحن</span><p>مطحون للكنكة</p></div>
          </div>
        </div>
      </div></section>

      {/* quick pair */}
      {pair.length > 0 && <section className="ic-panel ic-quick-pair"><div className="ic-wrap ic-space"><div className="ic-quick-pair__layout">
        <header>
          <h2>قعدة واحدة. وأكتر من مزاج.</h2>
          <p className="ic-prose">جنب قهوتك، خلّي للبيت اختيار تاني: كاكاو للمشروبات ووصفات الحلو، أو قهوة سريعة للأوقات المستعجلة.</p>
          <span className="ic-quick-pair__note">كل إضافة عبوة مستقلة بوزن وسعر واضحين. اختار الإضافة اللي تناسب يومك.</span>
        </header>
        <div className="ic-quick-pair__cards">
          {pair.map((p) => <QuickCross key={p.handle} item={p} use="اختيار يكمّل قهوتك" />)}
        </div>
      </div></div></section>}

      {/* brewing */}
      <section className="ic-panel ic-editorial ic-editorial--brewing"><div className="ic-wrap ic-space">
        <div className="ic-brewing">
          <div className="ic-brewing__copy">
            <h2>من اختيار البن… لأول رشفة.</h2>
            <p className="ic-prose">فنجان تحبه يبدأ باختيار فاهمه. اعرف الفرق بين التحميص والتوليفة، وخد من دليلنا خطوات بسيطة لتحضير فنجان على مزاجك.</p>
            <nav className="ic-story-links" aria-label="اكتشف القهوة">
              <a href="/pages/coffee-guide"><span><strong>دليل اختيار القهوة</strong><small>خطوات بسيطة تساعدك تختار وتحضّر.</small></span></a>
              <a href="/pages/about"><span><strong>اكتشف حكايتنا</strong><small>تعرّف على iCafe.</small></span></a>
            </nav>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ic-brewing__image" src="/images/shop/icafe-editorial-brewing-2026.png" alt="" loading="lazy" />
        </div>
      </div></section>

      {/* bestsellers */}
      {best.length > 0 && <section className="ic-panel ic-discovery ic-discovery--bestsellers"><div className="ic-wrap ic-space">
        <header className="ic-section-head"><div>
          <h2>اخترنا لك</h2>
          <p className="ic-prose">مجموعة مختارة من منتجاتنا.</p>
        </div></header>
        <div className="ic-discovery__track">{best.map((p) => <Card key={p.handle} item={p} />)}</div>
      </div></section>}


      {/* offers (from ibusiness_medical, only items ticked "Show on the iCafe site") */}
      {offers.length > 0 && (
        <section className="ic-panel ic-discovery ic-offers"><div className="ic-wrap ic-space">
          <header className="ic-section-head"><div><h2>عروض مميزة</h2></div></header>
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
        <nav className="ic-service-links" aria-label="خدمات iCafe">
          <a href="/policies/shipping-policy"><Icon name="truck" /><span><strong>الشحن والتوصيل</strong><small>اعرف المدة والتكلفة قبل تأكيد طلبك.</small></span></a>
          <a href="/pages/faq"><Icon name="payment" /><span><strong>طرق الدفع</strong><small>الدفع عند الاستلام والدفع الإلكتروني.</small></span></a>
          <a href="/policies/refund-policy"><Icon name="cup" /><span><strong>الاستبدال والاسترجاع</strong><small>تواصل معنا للمساعدة بخصوص طلبك.</small></span></a>
        </nav>
      </div></section>

      {/* faq */}
      <section className="ic-panel ic-panel--faq"><div className="ic-wrap ic-space ic-faq">
        <div><h2>كل اللي محتاج تعرفه قبل طلبك</h2></div>
        <div>{faq.map(([q, a]) => (
          <details key={q}><summary>{q}<span aria-hidden="true">＋</span></summary><div className="ic-prose"><p>{a}</p></div></details>
        ))}</div>
      </div></section>
    </>
  );
}
