"use client";
import { useRef } from "react";
import { RotateCcw } from "lucide-react";
import { resetPanel } from "@/app/(admin)/ibusinessc/actions";

/** Top admin only. Clears this browser's saved dashboard state (local/session storage, caches, cookies it can reach), signs out,
    and the next sign-in loads everything from the server again. It never touches data. */
export default function ResetButton() {
  const ref = useRef<HTMLDialogElement>(null);
  const clear = async () => {
    try { localStorage.clear(); sessionStorage.clear(); } catch { /* blocked storage */ }
    try { for (const k of await caches.keys()) await caches.delete(k); } catch { /* no Cache API */ }
    document.cookie.split(";").forEach((c) => { const n = c.split("=")[0].trim(); if (n) document.cookie = `${n}=;path=/;max-age=0`; });
  };
  return (
    <>
      <button className="iconbtn" aria-label="إعادة ضبط اللوحة" title="إعادة ضبط اللوحة" onClick={() => ref.current?.showModal()}><RotateCcw size={16} aria-hidden /></button>
      <dialog ref={ref} className="dlg" aria-label="إعادة ضبط اللوحة">
        <form action={resetPanel} onSubmit={clear}>
          <p style={{ margin: "0 0 8px" }}><b>إعادة ضبط اللوحة؟</b></p>
          <p className="hint" style={{ margin: "0 0 16px" }}>هتتمسح إعدادات المتصفح بتاعة اللوحة (القايمة المطوية، الكاش، الكوكيز) وهتتسجّل خروج، وبعد الدخول كل حاجة بتتحمّل من السيرفر من الأول. البيانات نفسها ما بتتمسحش.</p>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="btn ghost" onClick={() => ref.current?.close()}>إلغاء</button>
            <button className="btn danger" autoFocus>أعد الضبط</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
