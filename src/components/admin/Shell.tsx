"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Menu, Moon, Sun, User } from "lucide-react";
import ClientLogger from "./ClientLogger";
import ResetButton from "./ResetButton";
import Bell from "./Bell";
import type { Alert } from "@/lib/attention";

type Crumb = { href: string; title: string; group: string };

/** The frame: collapsible sidebar (remembered), top bar with the page path, and the light/dark switch (kept in a cookie so the server renders it right). */
export default function Shell({ sidebar, places, theme, canReset, userName, alerts, children }: { sidebar: React.ReactNode; places: Crumb[]; theme: "light" | "dark"; canReset?: boolean; userName: string; alerts: Alert[]; children: React.ReactNode }) {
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
      <button type="button" className="scrim" aria-label="إغلاق القايمة" onClick={() => setOpen(false)} />
      <div className="frame">
        <header className="topbar">
          <button className="iconbtn burger" aria-label="القائمة الجانبية" onClick={() => { if (window.innerWidth <= 1024) setOpen(!open); else { setCollapsed(!collapsed); localStorage.setItem("ic.side", collapsed ? "0" : "1"); } }}><span className="side-icon">{collapsed ? <ChevronLeft size={16} aria-hidden /> : <ChevronRight size={16} aria-hidden />}</span><Menu className="menu-icon" size={22} aria-hidden /></button>
          <nav className="crumbs grow" aria-label="المسار">
            <a href="/ibusinessc">لوحة التحكم</a>
            {here && here.href !== "/ibusinessc" && <><span aria-hidden="true">/</span><span>{here.group}</span><span aria-hidden="true">/</span><b>{here.title}</b></>}
          </nav>
          <Bell alerts={alerts} />
          {canReset && <ResetButton />}
          <button className="iconbtn" onClick={toggleTheme} aria-label={dark ? "الثيم الفاتح" : "الثيم الغامق"} title={dark ? "الثيم الفاتح" : "الثيم الغامق"}>{dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}</button>
          <a className="account" href="/ibusinessc/me"><span className="avatar"><User size={16} aria-hidden /></span><span className="txt">{userName}</span></a>
        </header>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
