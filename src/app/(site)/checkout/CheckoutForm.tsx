"use client";
import { useActionState, useEffect, useState, type ReactNode } from "react";
import { useT } from "@/components/UiText";
import { clearCart, useCart } from "@/lib/cart";
import { money } from "@/data/products";
import { checkCard, placeOrder, quote, type PlaceState } from "./actions";
import { phoneStatus } from "../account/actions";
import GovPicker from "./GovPicker";

const input = { display: "block", width: "100%", padding: ".65rem .8rem", border: "1px solid #cdbba8", borderRadius: 10, background: "#fff", font: "inherit" } as const;
const card = { background: "#fff", border: "1px solid #eadfd2", borderRadius: 16, padding: "1.2rem 1.3rem", marginBottom: "1.2rem" } as const;
const Req = () => <span aria-hidden="true" style={{ color: "#d4202c", marginInlineStart: 4, fontWeight: 700 }}>*</span>;

function Field({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: "1rem" }}>
      <label style={{ display: "block", marginBottom: ".3rem", fontWeight: 600, fontSize: ".95rem" }}>{label}{required && <Req />}{children}</label>
      {error && <small role="alert" style={{ color: "#b3261e" }}>{error}</small>}
    </div>
  );
}

export default function CheckoutForm({ governorates, customer }: { governorates: string[]; customer: { name: string; phone: string } | null }) {
  const t = useT();
  const lines = useCart();
  const items = lines.map((l) => ({ slug: l.handle, quantity: l.qty }));
  const key = JSON.stringify(items);
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [acct, setAcct] = useState<{ kind: "none" | "busy" | "exists" | "new" | "bad"; text?: string }>({ kind: "none" });
  const [gov, setGov] = useState("");
  const [cardNo, setCardNo] = useState("");
  const [cardState, setCardState] = useState<{ kind: "idle" | "busy" | "ok" | "bad" | "err"; text?: string }>({ kind: "idle" });
  const [appliedCard, setAppliedCard] = useState("");
  const [q, setQ] = useState<{ goods: number; delivery: number } | null>(null);
  const [qErr, setQErr] = useState("");
  const [state, action, pending] = useActionState<PlaceState, FormData>(placeOrder.bind(null, items), { ok: false });

  useEffect(() => {
    if (!items.length) return;
    let live = true;
    quote(JSON.parse(key), gov, appliedCard).then((r) => { if (!live) return; if (r.ok) { setQ(r); setQErr(""); } else setQErr(r.message); });
    return () => { live = false; };
  }, [key, gov, appliedCard]); // eslint-disable-line react-hooks/exhaustive-deps

  // Under the phone: does it already have an account, or will one be made with this order?
  useEffect(() => {
    if (customer) return;
    const p = phone.replace(/[\s\-]/g, "");
    if (!/^(\+?20|0)?1[0125]\d{8}$/.test(p)) { setAcct({ kind: "none" }); return; }
    setAcct({ kind: "busy" });
    let live = true;
    const t = setTimeout(async () => {
      const r = await phoneStatus(p);
      if (!live) return;
      setAcct(!r.ok ? { kind: "bad", text: r.message } : r.registered ? { kind: "exists" } : { kind: "new" });
    }, 450);
    return () => { live = false; clearTimeout(t); };
  }, [phone, customer]);

  useEffect(() => { if (state.ok && state.code) { clearCart(); window.location.href = `/order/${state.code}`; } }, [state]);

  async function verify() {
    setCardState({ kind: "busy" });
    const r = await checkCard(cardNo);
    if (!r.ok) return setCardState({ kind: "err", text: r.message });
    if (r.valid) { setAppliedCard(cardNo.trim()); setCardState({ kind: "ok", text: t("checkout.card_valid", { expires: r.expires ? t("checkout.card_valid_until", { date: r.expires }) : "" }) }); }
    else { setAppliedCard(""); setCardState({ kind: "bad", text: t("checkout.card_invalid") }); }
  }

  if (!lines.length && !state.ok) return <><p>{t("cart.empty")}</p><a href="/collections/all">{t("cart.browse")}</a></>;
  const e = state.errors ?? {};

  return (
    <form action={action} style={{ display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit,minmax(min(100%,340px),1fr))", alignItems: "start" }}>
      <div>
        <section style={card}>
          <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>{t("checkout.delivery_title")}</h2>
          <p style={{ margin: "0 0 1rem", fontSize: ".85rem", opacity: .75 }}>{t("checkout.required_hint", { star: "*" })}</p>
          <Field label={t("checkout.full_name")} required error={e.name}><input name="name" required autoComplete="name" defaultValue={customer?.name ?? ""} style={input} /></Field>
          <div style={{ display: "grid", gap: "0 1rem", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))" }}>
            <Field label={t("checkout.phone")} required error={e.phone}>
              <input name="phone" required inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01xxxxxxxxx" value={phone} onChange={(ev) => setPhone(ev.target.value)} readOnly={!!customer} style={{ ...input, textAlign: "right", background: customer ? "#f6efe6" : "#fff" }} />
            </Field>
            <Field label={t("checkout.email_optional")} error={e.email}><input name="email" type="email" autoComplete="email" dir="ltr" style={{ ...input, textAlign: "right" }} /></Field>
          </div>
          <p role="status" style={{ margin: "-.4em 0 1em", fontSize: ".88em", color: acct.kind === "exists" || customer ? "#1b7a3d" : acct.kind === "new" ? "#8a4b2a" : "#b3261e" }}>
              {customer ? t("checkout.acct_logged_in") : acct.kind === "busy" ? t("checkout.acct_checking") : acct.kind === "exists" ? t("checkout.acct_exists") : acct.kind === "new" ? t("checkout.acct_new") : acct.kind === "bad" ? acct.text : ""}
            </p>
          <div style={{ display: "grid", gap: "0 1rem", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))" }}>
            <div style={{ marginBottom: "1rem" }}>
              <div style={{ marginBottom: ".3rem", fontWeight: 600, fontSize: ".95rem" }}>{t("checkout.governorate")}<Req /></div>
              <GovPicker options={governorates} value={gov} onChange={setGov} error={e.governorate} />
            </div>
            <Field label={t("checkout.city")}><input name="city" autoComplete="address-level2" style={input} /></Field>
          </div>
          <Field label={t("checkout.address")} required error={e.address}><textarea name="address" required rows={3} autoComplete="street-address" placeholder={t("checkout.address_placeholder")} style={input} /></Field>
          <Field label={t("checkout.notes_optional")}><textarea name="notes" rows={2} style={input} /></Field>
        </section>

        <section style={card}>
          <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>{t("checkout.deilar_title")}</h2>
          <p style={{ margin: "0 0 .8rem", fontSize: ".85rem", opacity: .75 }}>{t("checkout.deilar_hint")}</p>
          <input type="hidden" name="card" value={appliedCard} />
          <div style={{ display: "flex", gap: ".6rem" }}>
            <input value={cardNo} onChange={(ev) => { setCardNo(ev.target.value); if (appliedCard) { setAppliedCard(""); setCardState({ kind: "idle" }); } }} onKeyDown={(ev) => { if (ev.key === "Enter") { ev.preventDefault(); verify(); } }} inputMode="numeric" dir="ltr" placeholder={t("checkout.card_number_placeholder")} aria-label={t("checkout.card_number_aria")} style={{ ...input, flex: 1, textAlign: "right" }} />
            <button type="button" className="ic-button" onClick={verify} disabled={cardState.kind === "busy" || cardNo.trim().length < 3}>{cardState.kind === "busy" ? "…" : t("checkout.verify")}</button>
          </div>
          {cardState.text && <p role="status" style={{ margin: ".6rem 0 0", color: cardState.kind === "ok" ? "#1b7a3d" : "#b3261e" }}>{cardState.kind === "ok" ? "✓ " : ""}{cardState.text}</p>}
        </section>
      </div>

      <aside style={{ ...card, background: "#faf5ee", position: "sticky", top: 100 }}>
        <h2 style={{ marginTop: 0, fontSize: "1.15rem" }}>{t("checkout.summary_title")}</h2>
        {lines.map((l) => (
          <div key={l.id} style={{ display: "flex", gap: ".8rem", alignItems: "center", padding: ".6rem 0", borderBottom: "1px solid #eadfd2" }}>
            <a href={`/products/${l.handle}`} target="_blank" rel="noreferrer" aria-label={t("checkout.open_product", { title: l.title })} style={{ position: "relative", flex: "none" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={l.image} alt={l.title} width={64} height={64} style={{ objectFit: "cover", borderRadius: 10, display: "block" }} />
              <span style={{ position: "absolute", top: -6, insetInlineEnd: -6, background: "#8a4b2a", color: "#fff", borderRadius: 999, fontSize: 11, minWidth: 18, height: 18, display: "grid", placeItems: "center" }}>{l.qty}</span>
            </a>
            <a href={`/products/${l.handle}`} target="_blank" rel="noreferrer" style={{ flex: 1, color: "inherit", fontSize: ".92rem", lineHeight: 1.4 }}>{l.title}</a>
            <b style={{ whiteSpace: "nowrap" }}>{money(l.price * l.qty)}</b>
          </div>
        ))}
        <div style={{ marginTop: ".8rem", display: "grid", gap: ".35rem" }}>
          {q ? <>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>{t("checkout.goods")}{appliedCard ? t("checkout.member_price") : ""}</span><b>{money(q.goods)}</b></div>
            <div style={{ display: "flex", justifyContent: "space-between" }}><span>{t("checkout.shipping")}{gov ? "" : t("checkout.shipping_by_gov")}</span><b>{money(q.delivery)}</b></div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.2rem", paddingTop: ".5rem", borderTop: "1px solid #eadfd2" }}><span>{t("checkout.total")}</span><b>{money(q.goods + q.delivery)}</b></div>
          </> : !qErr && <span style={{ opacity: .6 }}>{t("checkout.calculating")}</span>}
        </div>
        {qErr && <p role="alert" style={{ color: "#b3261e" }}>{qErr}</p>}
        <p style={{ margin: ".9rem 0" }}>{t("checkout.payment")} <b>{t("checkout.pay_cod")}</b></p>
        {state.message && <p role="alert" style={{ color: "#b3261e" }}>{state.message}</p>}
        <button className="ic-button" disabled={pending || !!qErr} style={{ width: "100%" }}>{pending ? t("checkout.sending") : t("checkout.confirm")}</button>
        <p style={{ fontSize: ".8rem", opacity: .65, marginBottom: 0 }}>{t("checkout.final_price_note")}</p>
      </aside>
    </form>
  );
}
