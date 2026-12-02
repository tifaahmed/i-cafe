"use client";
import { useActionState, useEffect, useState } from "react";
import { clearCart, useCart } from "@/lib/cart";
import { money } from "@/data/products";
import { placeOrder, quote, type PlaceState } from "./actions";

const box = { display: "block", width: "100%", padding: ".6rem", margin: ".25rem 0 .9rem", border: "1px solid #cdbba8", borderRadius: 8, font: "inherit" } as const;

export default function CheckoutForm({ governorates }: { governorates: string[] }) {
  const lines = useCart();
  const items = lines.map((l) => ({ slug: l.handle, quantity: l.qty }));
  const [gov, setGov] = useState("");
  const [q, setQ] = useState<{ goods: number; delivery: number } | null>(null);
  const [qErr, setQErr] = useState("");
  const [state, action, pending] = useActionState<PlaceState, FormData>(placeOrder.bind(null, items), { ok: false });
  const key = JSON.stringify(items);

  useEffect(() => {
    if (!items.length) return;
    let live = true;
    quote(JSON.parse(key), gov).then((r) => { if (!live) return; if (r.ok) { setQ(r); setQErr(""); } else setQErr(r.message); });
    return () => { live = false; };
  }, [key, gov]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (state.ok && state.code) { clearCart(); window.location.href = `/order/${state.code}`; }
  }, [state]);

  if (!lines.length && !state.ok) return <><p>السلة فاضية.</p><a href="/collections/all">تصفح المنتجات</a></>;
  const err = (k: string) => state.errors?.[k] && <small role="alert" style={{ color: "#b3261e", display: "block", marginTop: "-.7rem", marginBottom: ".8rem" }}>{state.errors[k]}</small>;

  return (
    <form action={action} style={{ display: "grid", gap: "2rem", gridTemplateColumns: "repeat(auto-fit,minmax(300px,1fr))", alignItems: "start" }}>
      <div>
        <label>الاسم بالكامل<input name="name" required autoComplete="name" style={box} /></label>{err("name")}
        <label>رقم الموبايل<input name="phone" required inputMode="tel" autoComplete="tel" dir="ltr" style={{ ...box, textAlign: "right" }} /></label>{err("phone")}
        <label>الإيميل (اختياري)<input name="email" type="email" autoComplete="email" dir="ltr" style={{ ...box, textAlign: "right" }} /></label>{err("email")}
        <label>المحافظة
          <select name="governorate" value={gov} onChange={(e) => setGov(e.target.value)} style={box}>
            <option value="">اختار المحافظة</option>
            {governorates.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label>المدينة / المنطقة<input name="city" autoComplete="address-level2" style={box} /></label>
        <label>العنوان بالتفصيل<textarea name="address" required rows={3} autoComplete="street-address" style={box} /></label>{err("address")}
        <label>ملاحظات (اختياري)<textarea name="notes" rows={2} style={box} /></label>
      </div>
      <aside style={{ background: "#f6efe6", padding: "1.2rem", borderRadius: 14 }}>
        <h2 style={{ marginTop: 0 }}>ملخص الطلب</h2>
        {lines.map((l) => <div key={l.id} style={{ display: "flex", justifyContent: "space-between", gap: ".5rem", padding: ".3rem 0" }}><span>{l.title} × {l.qty}</span></div>)}
        <hr />
        {q && <>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>المنتجات</span><b>{money(q.goods)}</b></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>الشحن{gov ? "" : " (يتحدد بالمحافظة)"}</span><b>{money(q.delivery)}</b></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.15rem", marginTop: ".4rem" }}><span>الإجمالي</span><b>{money(q.goods + q.delivery)}</b></div>
        </>}
        {qErr && <p role="alert" style={{ color: "#b3261e" }}>{qErr}</p>}
        <p style={{ margin: ".8rem 0" }}>الدفع: <b>عند الاستلام</b></p>
        {state.message && <p role="alert" style={{ color: "#b3261e" }}>{state.message}</p>}
        <button className="ic-button" disabled={pending || !!qErr} style={{ width: "100%" }}>{pending ? "بنبعت الطلب…" : "تأكيد الطلب"}</button>
        <p style={{ fontSize: ".85rem", opacity: .7 }}>السعر النهائي بيتحسب من المتجر وقت التأكيد.</p>
      </aside>
    </form>
  );
}
