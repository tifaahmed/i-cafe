"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import ClientLogger from "./ClientLogger";
import ResetButton from "./ResetButton";

type Crumb = { href: string; title: string; group: string };

/** The frame: collapsible sidebar (remembered), top bar with the page path, and the light/dark switch (kept in a cookie so the server renders it right). */
export default function Shell({ sidebar, places, theme, canReset, children }: { sidebar: React.ReactNode; places: Crumb[]; theme: "light" | "dark"; canReset?: boolean; children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(theme === "dark");
  const path = usePathname();
  useEffect(() => { setCollapsed(localStorage.getItem("ic.side") === "1"); }, []);
  useEffect(() => { setOpen(false); }, [path]);
  const here = [...places].sort((a, b) => b.href.length - a.href.length).find((p) => path === p.href || path.startsWith(p.href + "/"));
  const toggleTheme = () => {
    const next = !dark; setDark(next);
    document.documentElement.dataset.theme = next ? "dark" : "light";
    document.cookie = `ic_theme=${next ? "dark" : "light"};path=/;max-age=31536000;samesite=lax`;
  };
  return (
    <div className={`shell${collapsed ? " collapsed" : ""}${open ? " open" : ""}`}>
      <ClientLogger />
      {sidebar}
      <div className="frame">
        <header className="topbar">
          <button className="iconbtn" aria-label="القائمة الجانبية" onClick={() => { if (window.innerWidth <= 860) setOpen(!open); else { setCollapsed(!collapsed); localStorage.setItem("ic.side", collapsed ? "0" : "1"); } }}>☰</button>
          <nav className="crumbs grow" aria-label="المسار">
            <a href="/ibusinessc">لوحة التحكم</a>
            {here && here.href !== "/ibusinessc" && <><span aria-hidden="true">/</span><span>{here.group}</span><span aria-hidden="true">/</span><b>{here.title}</b></>}
          </nav>
          {canReset && <ResetButton />}
          <button className="iconbtn" onClick={toggleTheme} aria-label={dark ? "الثيم الفاتح" : "الثيم الغامق"} title={dark ? "الثيم الفاتح" : "الثيم الغامق"}>{dark ? "☀" : "☾"}</button>
        </header>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
