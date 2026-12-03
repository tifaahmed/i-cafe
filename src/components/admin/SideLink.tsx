"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronLeft } from "lucide-react";
import AdminIcon from "./AdminIcon";
import type { MenuGroup, MenuItem } from "@/lib/admin-menu";

const isOn = (path: string, href: string) => (href === "/ibusinessc" ? path === href : path === href || path.startsWith(href + "/"));

export default function SideLink({ item }: { item: MenuItem }) {
  const on = isOn(usePathname(), item.href);
  return (
    <Link href={item.href} aria-current={on ? "page" : undefined} prefetch={false} className="leaf">
      <AdminIcon name={item.icon} color={on ? undefined : item.color} />
      <span className="txt">{item.title}</span>
      {item.badge ? <span className="badge">{item.badge}</span> : null}
    </Link>
  );
}

/** Collapsible groups: closed until opened (remembered); the group holding the current page is always open. */
export function SideGroups({ groups }: { groups: MenuGroup[] }) {
  const path = usePathname();
  const [opened, setOpened] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try { setOpened(JSON.parse(localStorage.getItem("ic.nav") ?? "{}")); } catch (e) { console.warn("nav state", e); }
  }, []);
  return (
    <>
      {groups.map((g) => {
        const open = g.items.some((i) => isOn(path, i.href)) || !!opened[g.id];
        return (
          <div key={g.id}>
            <button type="button" className="grp" aria-expanded={open} onClick={() => { const next = { ...opened, [g.id]: !open }; setOpened(next); localStorage.setItem("ic.nav", JSON.stringify(next)); }}>
              <AdminIcon name={g.icon} color={g.color} />
              <span className="txt">{g.title}</span>
              <span className="n">{g.items.length}</span>
              <ChevronLeft aria-hidden size={16} className="chev" />
            </button>
            {open && <div className="sub-items">{g.items.map((i) => <SideLink key={i.href} item={i} />)}</div>}
          </div>
        );
      })}
    </>
  );
}
