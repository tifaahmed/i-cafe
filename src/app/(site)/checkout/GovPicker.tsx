"use client";
import { useT } from "@/components/UiText";
import { useEffect, useRef, useState } from "react";

/** Governorate as a popup (modal list with search). The chosen value goes out in a hidden input. */
export default function GovPicker({ options, value, onChange, error }: { options: string[]; value: string; onChange: (v: string) => void; error?: string }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = dlg.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  const list = options.filter((o) => o.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      <input type="hidden" name="governorate" value={value} />
      <button type="button" onClick={() => { setQ(""); setOpen(true); }} aria-haspopup="dialog" style={{ display: "flex", justifyContent: "space-between", width: "100%", padding: ".65rem .8rem", border: `1px solid ${error ? "#b3261e" : "#cdbba8"}`, borderRadius: 10, background: "#fff", font: "inherit", cursor: "pointer", textAlign: "start" }}>
        <span style={{ opacity: value ? 1 : .55 }}>{value || t("checkout.gov_choose")}</span><span aria-hidden="true">▾</span>
      </button>
      {error && <small role="alert" style={{ color: "#b3261e" }}>{error}</small>}
      <dialog ref={dlg} onClose={() => setOpen(false)} onClick={(e) => e.target === dlg.current && setOpen(false)} style={{ border: "none", borderRadius: 16, padding: 0, width: "min(92vw,380px)", maxHeight: "80vh" }}>
        <div style={{ padding: "1rem", display: "grid", gap: ".6rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><b>{t("checkout.gov_choose")}</b><button type="button" aria-label={t("checkout.gov_close")} onClick={() => setOpen(false)} style={{ border: 0, background: "none", fontSize: 20, cursor: "pointer" }}>✕</button></div>
          <input autoFocus type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("checkout.gov_search")} style={{ padding: ".55rem", border: "1px solid #cdbba8", borderRadius: 8, font: "inherit" }} />
          <ul role="listbox" style={{ listStyle: "none", margin: 0, padding: 0, overflowY: "auto", maxHeight: "46vh" }}>
            {list.map((o) => (
              <li key={o} role="option" aria-selected={o === value}>
                <button type="button" onClick={() => { onChange(o); setOpen(false); }} style={{ width: "100%", textAlign: "start", padding: ".6rem .5rem", border: 0, borderBottom: "1px solid #eee", background: o === value ? "#f6efe6" : "none", font: "inherit", cursor: "pointer" }}>{o}{o === value ? " ✓" : ""}</button>
              </li>
            ))}
            {!list.length && <li style={{ padding: ".6rem", opacity: .6 }}>{t("checkout.gov_none")}</li>}
          </ul>
        </div>
      </dialog>
    </>
  );
}
