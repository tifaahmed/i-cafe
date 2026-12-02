import Icon from "./Icon";

const shop = [["كل المنتجات", "/collections/all"], ["البن التركي", "/collections/frontpage"], ["الإسبريسو", "/collections/اسبرسو"], ["القهوة سريعة الذوبان", "/collections/قهوة-سريعة-التحضير"], ["الكاكاو الخام", "/collections/كاكو"], ["iCafe… قهوة على ذوقك", "/pages/about"]];
const help = [["الأسئلة الشائعة", "/pages/faq"], ["دليلك لاختيار القهوة وتحضيرها", "/pages/coffee-guide"], ["مكتبة القهوة", "/pages/coffee-library"], ["الأسعار والأوزان", "/pages/coffee-prices"], ["الشحن والتوصيل", "/pages/shipping-policy"], ["الاستبدال والاسترجاع", "/pages/refund-policy"], ["سياسة الخصوصية", "/policies/privacy-policy"], ["الشروط والأحكام", "/pages/terms-of-service"], ["تواصل معنا", "/pages/contact"]];

export default function Footer() {
  return (
    <footer>
      <div className="ic-footer-v11">
        <div className="ic-wrap ic-footer-v11__grid">
          <div className="ic-footer-v11__brand">
            <a className="ic-footer-v11__logo" href="/" aria-label="iCafe"><span className="ic-footer-v11__wordmark">iCafe</span></a>
            <p className="ic-footer-v11__tagline">القهوة… على مزاجك... الكيف الحلال</p>
          </div>
          <details className="ic-footer-v11__links ic-footer-v11__shop" open>
            <summary><h3>تسوّق</h3><span aria-hidden="true" /></summary>
            <nav aria-label="تسوّق">{shop.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
          </details>
          <details className="ic-footer-v11__links ic-footer-v11__help" open>
            <summary><h3>مساعدة</h3><span aria-hidden="true" /></summary>
            <nav aria-label="مساعدة">{help.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
          </details>
          <div className="ic-footer-v11__newsletter">
            <h2>خليك قريب من iCafe</h2>
            <p id="nl-text">اشترك عشان تعرف جديد عالم القهوة.</p>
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
          <p>© 2026 iCafe. جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
