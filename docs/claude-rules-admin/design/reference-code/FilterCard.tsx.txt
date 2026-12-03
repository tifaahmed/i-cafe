"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, ListFilter } from "lucide-react";

/** Filters apply by themselves (no "apply" button); the choice stays in the URL. Controls anywhere on the page join with form={id}. */
export default function FilterCard({ id, base, active, total, actions, extra, children }: { id: string; base: string; active: number; total: number; actions?: React.ReactNode; extra?: React.ReactNode; children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(true);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => { setOpen(localStorage.getItem("ic.filters") !== "0" && (window.innerWidth > 767 || active > 0)); }, [active]);
  useEffect(() => {
    const go = (ev: Event) => {
      const el = ev.target as HTMLInputElement;
      if (!el.form || el.form.id !== id) return;
      const typed = el.tagName === "INPUT" && (el.type === "text" || el.type === "search");
      if (ev.type !== (typed ? "input" : "change")) return;
      clearTimeout(timer.current);
      const form = el.form;
      timer.current = setTimeout(() => {
        const out = new URLSearchParams();
        const cols: string[] = [];
        for (const [k, v] of new FormData(form)) {
          if (k === "colpick") cols.push(String(v));
          else if (String(v) && !(k === "per" && v === "25") && !(k === "view" && v === "rows") && !(k === "sort" && v === "sort") && !(k === "dir" && v === "asc")) out.set(k, String(v));
        }
        if (cols.length) out.set("cols", cols.join(","));
        const t = out.toString();
        router.replace(t ? `${base}?${t}` : base, { scroll: false });
      }, typed ? 450 : 0);
    };
    document.addEventListener("input", go);
    document.addEventListener("change", go);
    return () => { document.removeEventListener("input", go); document.removeEventListener("change", go); clearTimeout(timer.current); };
  }, [id, base, router]);
  return (
    <section className="card filters" aria-label="التصفية">
      <div className="row">
        <strong className="title"><ListFilter size={16} aria-hidden />التصفية{active > 0 && <span className="pill warn">{active}</span>}</strong>
        <span className="hint">{total} سجل</span>
        {actions}
        <button type="button" className="btn ghost sm" aria-expanded={open} onClick={() => { setOpen(!open); localStorage.setItem("ic.filters", open ? "0" : "1"); }}>{open ? <ChevronUp size={16} aria-hidden /> : <ChevronDown size={16} aria-hidden />}{open ? "إخفاء الفلاتر" : "إظهار الفلاتر"}</button>
      </div>
      <form id={id} method="get" action={base} className="fgrid" hidden={!open}>{children}<button className="sr">تطبيق</button></form>
      {extra}
    </section>
  );
}
