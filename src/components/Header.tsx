"use client";
import { useEffect, useState } from "react";

export type MenuItem = { label: string; href: string; children: { label: string; href: string }[] };

export default function Header({ menu, logo }: { menu: MenuItem[]; logo: string }) {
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
              <button className="hdt-push-menu-btn hdt-menu-bar hdt-flex hdt-justify-center hdt-align-center" aria-label="القائمة" onClick={() => setOpen(!open)}>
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
                    <li key={m.href + m.label} className="ic-dd" style={{ position: "relative" }}>
                      <a href={m.href} aria-current={m.href === "/" ? "page" : undefined}>{m.label}{m.children.length ? " ▾" : ""}</a>
                      {m.children.length > 0 && (
                        <ul className="ic-dd__menu">
                          {m.children.map((c) => <li key={c.href + c.label}><a href={c.href}>{c.label}</a></li>)}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <div className="hdt-flex hdt-justify-end hdt-site-top_nav">
              <div className="hdt-site-nav_icon"><a href="/search" aria-label="بحث">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              </a></div>
              <div className="hdt-site-nav_icon"><a href="/account" aria-label="حسابي">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
              </a></div>
              <div className="hdt-site-nav_icon"><a href="/cart" aria-label="السلة">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0" /></svg>
              </a></div>
            </div>
          </div>
        </div>
        {open && (
          <nav className="ic-wrap" style={{ background: "#fffaf4", padding: 16, borderRadius: 12, marginTop: 8 }}>
            {menu.flatMap((m) => [{ label: m.label, href: m.href }, ...m.children]).map((m) => <a key={m.href + m.label} href={m.href} style={{ display: "block", padding: "10px 0", color: "#33251f" }}>{m.label}</a>)}
          </nav>
        )}
      </div>
    </header>
  );
}
