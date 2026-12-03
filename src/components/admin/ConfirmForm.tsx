"use client";
import { useRef } from "react";

/** A button that asks first (native <dialog>, keyboard and focus handled by the browser) and only then runs the server action.
    Every permanent delete uses this: "the final delete needs an explicit confirmation". */
export default function ConfirmForm({ action, label, message, confirmLabel = "تأكيد الحذف", className = "btn danger sm", title }: { action: () => void | Promise<void>; label: React.ReactNode; title?: string; message: React.ReactNode; confirmLabel?: string; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className={className} title={title} aria-label={title} onClick={() => ref.current?.showModal()}>{label}</button>
      <dialog ref={ref} className="dlg" aria-label={title ?? (typeof label === "string" ? label : confirmLabel)} onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
        <form action={action} onSubmit={() => ref.current?.close()}>
          <div style={{ margin: "0 0 16px" }}>{message}</div>
          <div className="row" style={{ justifyContent: "flex-end" }}>
            <button type="button" className="btn ghost" onClick={() => ref.current?.close()}>إلغاء</button>
            <button className="btn danger" autoFocus>{confirmLabel}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
