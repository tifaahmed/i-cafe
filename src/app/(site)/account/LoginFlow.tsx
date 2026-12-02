"use client";
import { useEffect, useState } from "react";
import { loginPassword, phoneStatus, sendCode, verifyCode } from "./actions";

type Mode = "phone" | "password" | "otp";
const input = { display: "block", width: "100%", padding: ".7em .9em", border: "1px solid #cdbba8", borderRadius: 10, background: "#fff", font: "inherit", margin: ".3em 0 1em" } as const;
const btn = { width: "100%", padding: ".85em", border: 0, borderRadius: 12, background: "#8a4b2a", color: "#fff", font: "inherit", fontWeight: 700, cursor: "pointer" } as const;
const link = { background: "none", border: 0, color: "#8a4b2a", font: "inherit", textDecoration: "underline", cursor: "pointer", padding: 0 } as const;

export default function LoginFlow() {
  const [mode, setMode] = useState<Mode>("phone");
  const [phone, setPhone] = useState("");
  const [pw, setPw] = useState("");
  const [code, setCode] = useState("");
  const [forgot, setForgot] = useState(false);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  useEffect(() => { if (wait <= 0) return; const t = setTimeout(() => setWait(wait - 1), 1000); return () => clearTimeout(t); }, [wait]);

  const done = () => { window.location.href = "/account"; };
  const run = async (f: () => Promise<void>) => { setBusy(true); setErr(""); try { await f(); } catch { setErr("حصل خطأ. جرّب تاني."); } finally { setBusy(false); } };

  const askCode = (forReset: boolean) => run(async () => {
    const r = await sendCode(phone);
    if (!r.ok) { if (r.retryAfter) setWait(r.retryAfter); return setErr(r.message ?? "تعذّر إرسال الكود."); }
    setForgot(forReset); setMode("otp"); setCode(""); setWait(r.retryAfter ?? 60);
    setNote(r.delivery === "sms" ? "بعتنالك كود على رقمك." : "اكتب الكود المعتمد (تجريبي).");
  });

  const next = () => run(async () => {
    const s = await phoneStatus(phone);
    if (!s.ok) return setErr(s.message ?? "");
    if (s.registered && s.hasPassword) { setMode("password"); setPw(""); return; }
    await askCode(false); // no account yet, or no password yet → a code, then a mandatory password
  });

  return (
    <div style={{ maxWidth: 420, margin: "0 auto" }}>
      {mode === "phone" && (
        <form onSubmit={(e) => { e.preventDefault(); next(); }}>
          <label>رقم الموبايل<span style={{ color: "#d4202c" }}> *</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01xxxxxxxxx" required style={{ ...input, textAlign: "right" }} />
          </label>
          <button style={btn} disabled={busy}>{busy ? "…" : "متابعة"}</button>
          <p style={{ fontSize: ".85em", opacity: .7 }}>لو معندكش حساب، هيتعملك حساب جديد على الرقم ده بكود يوصلك.</p>
        </form>
      )}
      {mode === "password" && (
        <form onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await loginPassword(phone, pw); if (r.ok) done(); else { setErr(r.message ?? ""); if (r.retryAfter) setWait(r.retryAfter); } }); }}>
          <p dir="ltr" style={{ textAlign: "right" }}><b>{phone}</b> <button type="button" style={link} onClick={() => { setMode("phone"); setErr(""); }}>تغيير</button></p>
          <label>الرقم السري<span style={{ color: "#d4202c" }}> *</span>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required autoFocus style={input} />
          </label>
          <button style={btn} disabled={busy || wait > 0}>{busy ? "…" : wait > 0 ? `استنى ${wait} ثانية` : "دخول"}</button>
          <p style={{ display: "flex", justifyContent: "space-between", gap: "1em", flexWrap: "wrap" }}>
            <button type="button" style={link} onClick={() => askCode(true)}>نسيت الرقم السري</button>
            <button type="button" style={link} onClick={() => askCode(false)}>ادخل بكود OTP</button>
          </p>
        </form>
      )}
      {mode === "otp" && (
        <form onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await verifyCode(phone, code, forgot); if (r.ok) done(); else setErr(r.message ?? ""); }); }}>
          <p dir="ltr" style={{ textAlign: "right" }}><b>{phone}</b> <button type="button" style={link} onClick={() => { setMode("phone"); setErr(""); }}>تغيير</button></p>
          <p>{note}{forgot ? " بعد الدخول هتختار رقم سري جديد." : ""}</p>
          <label>كود التحقق<span style={{ color: "#d4202c" }}> *</span>
            <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" dir="ltr" required autoFocus style={{ ...input, textAlign: "center", letterSpacing: ".4em", fontSize: "1.3em" }} />
          </label>
          <button style={btn} disabled={busy}>{busy ? "…" : "تأكيد"}</button>
          <p><button type="button" style={link} disabled={wait > 0 || busy} onClick={() => askCode(forgot)}>{wait > 0 ? `إعادة الإرسال بعد ${wait} ثانية` : "إعادة إرسال الكود"}</button></p>
        </form>
      )}
      {err && <p role="alert" style={{ color: "#b3261e", marginTop: ".6em" }}>{err}</p>}
    </div>
  );
}
