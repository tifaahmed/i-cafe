"use client";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

/** Quick look at one record, in the gold dialog. Its open state lives in the URL (?quick=id), so Back closes it and a link reopens it. */
export default function QuickView({ title, closeHref, children }: { title: string; closeHref: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  const close = () => router.replace(closeHref, { scroll: false });
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className="dlg" aria-label={title} onCancel={(e) => { e.preventDefault(); close(); }} onClick={(e) => { if (e.target === ref.current) close(); }}>
      <div className="dlg-card">
        <header className="row"><h2 className="grow">{title}</h2><button type="button" className="iconbtn" aria-label="إغلاق" onClick={close}><X size={16} aria-hidden /></button></header>
        {children}
      </div>
    </dialog>
  );
}
