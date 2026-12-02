import Icon from "./Icon";

import { getGroup, getNav } from "@/lib/content";

export default function Footer() {
  const site = getGroup("site");
  const shop = getNav("footer_shop");
  const help = getNav("footer_help");
  return (
    <footer>
      <div className="ic-footer-v11">
        <div className="ic-wrap ic-footer-v11__grid">
          <div className="ic-footer-v11__brand">
            <a className="ic-footer-v11__logo" href="/" aria-label="iCafe"><span className="ic-footer-v11__wordmark">iCafe</span></a>
            <p className="ic-footer-v11__tagline">{site.footer_tagline}</p>
          </div>
          <details className="ic-footer-v11__links ic-footer-v11__shop" open>
            <summary><h3>تسوّق</h3><span aria-hidden="true" /></summary>
            <nav aria-label="تسوّق">{shop.map((l) => <a key={l.id} href={l.href}>{l.label}</a>)}</nav>
          </details>
          <details className="ic-footer-v11__links ic-footer-v11__help" open>
            <summary><h3>مساعدة</h3><span aria-hidden="true" /></summary>
            <nav aria-label="مساعدة">{help.map((l) => <a key={l.id} href={l.href}>{l.label}</a>)}</nav>
          </details>
          <div className="ic-footer-v11__newsletter">
            <h2>{site.newsletter_heading}</h2>
            <p id="nl-text">{site.newsletter_text}</p>
            <form className="ic-newsletter__form">
              <label className="sr-only" htmlFor="nl-email">البريد الإلكتروني</label>
              <div className="ic-footer-v11__email-row">
                <input id="nl-email" type="email" placeholder="بريدك الإلكتروني" autoComplete="email" required aria-describedby="nl-text" dir="rtl" />
                <button type="submit">اشترك</button>
              </div>
            </form>
          </div>
        </div>
        <div className="ic-wrap ic-footer-v11__confidence">
          <span><Icon name="truck" />توصيل لجميع أنحاء الجمهورية</span>
          <span><Icon name="shield" />وسائل دفع آمنة ومتعددة</span>
        </div>
        <div className="ic-wrap ic-footer-v11__bottom">
          <div className="ic-footer-v11__payments"><span>طرق الدفع</span>
            <div className="ic-payments"><span>Visa</span><span>Mastercard</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="ic-local-payment ic-local-payment--meeza"><img src="/images/shop/icafe-meeza.png" width={32} height={20} alt="ميزة" /></span>
              <span>الدفع عند الاستلام</span></div>
          </div>
          <p>© 2026 {site.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
