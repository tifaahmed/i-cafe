"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { Bell as BellIcon } from "lucide-react";
import type { Alert } from "@/lib/attention";

export default function Bell({ alerts }: { alerts: Alert[] }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const path = usePathname();
  useEffect(() => { if (ref.current) ref.current.open = false; }, [path]);
  useEffect(() => {
    const out = (e: Event) => { if (ref.current?.open && !ref.current.contains(e.target as Node)) ref.current.open = false; };
    document.addEventListener("pointerdown", out);
    return () => document.removeEventListener("pointerdown", out);
  }, []);
  return (
    <details ref={ref} className="bell">
      <summary className="iconbtn" aria-label={`التنبيهات (${alerts.length})`} title="التنبيهات"><BellIcon size={16} aria-hidden />{alerts.length > 0 && <span className="count">{alerts.length}</span>}</summary>
      <div className="menu">
        {alerts.length === 0 && <p className="hint">مفيش تنبيهات.</p>}
        {alerts.map((a) => <a key={a.text} href={a.href}><span className={`pill ${a.level === "bad" ? "bad" : a.level === "warn" ? "warn" : ""}`}>{a.level === "bad" ? "مهم" : a.level === "warn" ? "تنبيه" : "معلومة"}</span> {a.text}</a>)}
      </div>
    </details>
  );
}
