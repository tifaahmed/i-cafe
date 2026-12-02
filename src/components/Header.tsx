"use client";
import { useEffect, useState } from "react";
import CartCount from "./CartCount";
import { useT } from "@/components/UiText";

export type MenuItem = { label: string; href: string; children: { label: string; href: string }[] };

export default function Header({ menu, logo }: { menu: MenuItem[]; logo: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header>
      <div className={`hdt-main-header ic-header-shell ic-header-v12 hdt-header-logo_left hdt-header-fullwidth-true hdt-header-tranparent-true is-sticky${solid ? " is-scrolled" : ""}`} style={{ position: "fixed", top: 0, insetInline: 0, zIndex: 50 }}>
        <div className="hdt-container-full hdt-px-15">
          <div data-header-height className="hdt-flex hdt-align-center hdt-spacing-15 md:hdt-px-15 hdt-px-10">
            <div className="lg:hdt-hidden md:hdt-custom-col-4 hdt-custom-col-3">
              <button className="hdt-push-menu-btn hdt-menu-bar hdt-flex hdt-justify-center hdt-align-center" aria-label={t("header.menu")} onClick={() => setOpen(!open)}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" /></svg>
              </button>
            </div>
            <div className="hdt-flex hdt-align-center hdt-justify-start hdt-col-logo">
              <div className="hdt-logo hdt-flex hdt-align-center">
                <a className="hdt-inline-flex hdt-align-center" href="/">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className="hdt-logo-img" src={logo} alt="iCafe" width={90} height={40} />
                </a>
              </div>
            </div>
            <div className="hdt-header-col lg:hdt-block hdt-hidden">
              <nav className="hdt-navigation hdt-text-center">
                <ul id="hdt-nav-ul" className="hdt-nav__ul hdt-inline-flex hdt-align-center hdt-justify-center">
                  {menu.map((m) => (
                    <li key={m.href + m.label}>
                      <a href={m.href} aria-current={m.href === "/" ? "page" : undefined}>{m.label}</a>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <div className="hdt-flex hdt-justify-end hdt-site-top_nav">
              <div className="hdt-site-nav_icon"><a href="/search" aria-label={t("header.search")}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              </a></div>
              <div className="hdt-site-nav_icon"><a href="/account" aria-label={t("header.account")}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
              </a></div>
              <div className="hdt-site-nav_icon"><a href="/cart" aria-label={t("header.cart")} style={{ position: "relative" }}><CartCount />
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0" /></svg>
              </a></div>
            </div>
          </div>
        </div>
        {open && (
          <nav className="ic-wrap" style={{ background: "#fffaf4", padding: 16, borderRadius: 12, marginTop: 8 }}>
            {menu.map((m) => <a key={m.href + m.label} href={m.href} style={{ display: "block", padding: "10px 0", color: "#33251f" }}>{m.label}</a>)}
          </nav>
        )}
      </div>
    </header>
  );
}
