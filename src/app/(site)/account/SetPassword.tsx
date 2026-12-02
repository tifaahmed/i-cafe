"use client";
import { useState } from "react";
import { savePassword } from "./actions";

const input = { display: "block", width: "100%", padding: ".7em .9em", border: "1px solid #cdbba8", borderRadius: 10, background: "#fff", font: "inherit", margin: ".3em 0 1em" } as const;

export default function SetPassword({ mandatory }: { mandatory: boolean }) {
  const [a, setA] = useState(""); const [b, setB] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [ok, setOk] = useState(false);
  return (
    <form style={{ maxWidth: 420 }} onSubmit={async (e) => { e.preventDefault(); setBusy(true); setErr(""); const r = await savePassword(a, b); setBusy(false); if (r.ok) { setOk(true); if (mandatory) window.location.href = "/account"; } else setErr(r.message ?? ""); }}>
      <label>الرقم السري الجديد<span style={{ color: "#d4202c" }}> *</span><input type="password" value={a} onChange={(e) => setA(e.target.value)} autoComplete="new-password" minLength={8} required style={input} /></label>
      <label>تأكيد الرقم السري<span style={{ color: "#d4202c" }}> *</span><input type="password" value={b} onChange={(e) => setB(e.target.value)} autoComplete="new-password" minLength={8} required style={input} /></label>
      <button disabled={busy} style={{ width: "100%", padding: ".85em", border: 0, borderRadius: 12, background: "#8a4b2a", color: "#fff", font: "inherit", fontWeight: 700, cursor: "pointer" }}>{busy ? "…" : "حفظ الرقم السري"}</button>
      {ok && !mandatory && <p style={{ color: "#1b7a3d" }}>✓ اتحفظ.</p>}
      {err && <p role="alert" style={{ color: "#b3261e" }}>{err}</p>}
    </form>
  );
}
