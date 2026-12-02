import Icon from "./Icon";

import { getGroup, getNav } from "@/lib/content";
import { getUiTexts } from "@/lib/ui-text";
import { channelHref, getChannels } from "@/lib/site-extras";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  const site = getGroup("site");
  const shop = getNav("footer_shop");
  const help = getNav("footer_help");
  const t = getUiTexts();
  const chans = getChannels().filter((c) => channelHref(c));
  return (
    <footer>
      <div className="ic-footer-v11">
        <div className="ic-wrap ic-footer-v11__grid">
          <div className="ic-footer-v11__brand">
            <a className="ic-footer-v11__logo" href="/" aria-label="iCafe"><span className="ic-footer-v11__wordmark">iCafe</span></a>
            <p className="ic-footer-v11__tagline">{site.footer_tagline}</p>
          </div>
          <details className="ic-footer-v11__links ic-footer-v11__shop" open>
            <summary><h3>{t["footer.shop"]}</h3><span aria-hidden="true" /></summary>
            <nav aria-label={t["footer.shop"]}>{shop.map((l) => <a key={l.id} href={l.href}>{l.label}</a>)}</nav>
          </details>
          <details className="ic-footer-v11__links ic-footer-v11__help" open>
            <summary><h3>{t["footer.help"]}</h3><span aria-hidden="true" /></summary>
            <nav aria-label={t["footer.help"]}>{help.map((l) => <a key={l.id} href={l.href}>{l.label}</a>)}</nav>
          </details>
          <div className="ic-footer-v11__newsletter">
            <h2>{site.newsletter_heading}</h2>
            <p id="nl-text">{site.newsletter_text}</p>
            <NewsletterForm t={{ email: t["newsletter.email_label"], placeholder: t["newsletter.placeholder"], button: t["newsletter.button"], thanks: t["newsletter.thanks"] }} />
          </div>
          {chans.length > 0 && <details className="ic-footer-v11__links" open><summary><h3>{t["footer.contact"]}</h3><span aria-hidden="true" /></summary><nav aria-label={t["footer.contact"]}>{chans.map((c) => <a key={c.id} href={channelHref(c)!} rel="noopener" target={channelHref(c)!.startsWith("http") ? "_blank" : undefined}>{c.label}</a>)}</nav></details>}
        </div>
        <div className="ic-wrap ic-footer-v11__confidence">
          <span><Icon name="truck" />{t["footer.delivery"]}</span>
          <span><Icon name="shield" />{t["footer.secure_payment"]}</span>
        </div>
        <div className="ic-wrap ic-footer-v11__bottom">
          <div className="ic-footer-v11__payments"><span>{t["footer.payment_methods"]}</span>
            <div className="ic-payments"><span>Visa</span><span>Mastercard</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="ic-local-payment ic-local-payment--meeza"><img src="/images/shop/icafe-meeza.png" width={32} height={20} alt={t["footer.meeza_alt"]} /></span>
              <span>{t["footer.cod"]}</span></div>
          </div>
          <p>© 2026 {site.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
