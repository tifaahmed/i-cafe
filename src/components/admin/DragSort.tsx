"use client";
import { useEffect, useState } from "react";
import { reorderEntity } from "@/app/(admin)/ibusinessc/actions";

/** Drag a row by its grip to change the order on the site (the arrows stay for keyboards and phones). Only within the same data-group. */
export default function DragSort({ entity, tableId }: { entity: string; tableId: string }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const body = document.getElementById(tableId)?.querySelector("tbody");
    if (!body) return;
    let from: HTMLTableRowElement | null = null;
    const rowOf = (ev: Event) => (ev.target as HTMLElement).closest?.("tr[data-id]") as HTMLTableRowElement | null;
    const start = (ev: DragEvent) => {
      const grip = (ev.target as HTMLElement).closest?.(".grip");
      from = grip ? rowOf(ev) : null;
      if (from && ev.dataTransfer) { ev.dataTransfer.setData("text/plain", from.dataset.id!); ev.dataTransfer.setDragImage(from, 0, 0); from.classList.add("dragging"); }
    };
    const over = (ev: DragEvent) => { const to = rowOf(ev); if (from && to && to !== from && to.dataset.group === from.dataset.group) ev.preventDefault(); };
    const drop = async (ev: DragEvent) => {
      const to = rowOf(ev);
      if (!from || !to || to === from || to.dataset.group !== from.dataset.group) return;
      ev.preventDefault();
      const rows = [...body.querySelectorAll<HTMLTableRowElement>("tr[data-id]")].filter((x) => x.dataset.group === from!.dataset.group);
      const ids = rows.map((x) => Number(x.dataset.id));
      const a = rows.indexOf(from), b = rows.indexOf(to);
      ids.splice(b, 0, ...ids.splice(a, 1));
      try { setFailed(!(await reorderEntity(entity, ids))); } catch (err) { console.error("reorder failed", err); setFailed(true); }
    };
    const end = () => { from?.classList.remove("dragging"); from = null; };
    body.addEventListener("dragstart", start); body.addEventListener("dragover", over); body.addEventListener("drop", drop); body.addEventListener("dragend", end);
    return () => { body.removeEventListener("dragstart", start); body.removeEventListener("dragover", over); body.removeEventListener("drop", drop); body.removeEventListener("dragend", end); };
  });
  return failed ? <p className="msg err" role="alert">تعذّر حفظ الترتيب. حدّث الصفحة وجرّب تاني.</p> : null;
}
