"use client";
import { useEffect, useState } from "react";
import { useT } from "@/components/UiText";
import { loginPassword, phoneStatus, sendCode, verifyCode } from "./actions";

type Mode = "phone" | "password" | "otp";
const input = { display: "block", width: "100%", padding: ".7em .9em", border: "1px solid #cdbba8", borderRadius: 10, background: "#fff", font: "inherit", margin: ".3em 0 1em" } as const;
const btn = { width: "100%", padding: ".85em", border: 0, borderRadius: 12, background: "#8a4b2a", color: "#fff", font: "inherit", fontWeight: 700, cursor: "pointer" } as const;
const link = { background: "none", border: 0, color: "#8a4b2a", font: "inherit", textDecoration: "underline", cursor: "pointer", padding: 0 } as const;

export default function LoginFlow() {
  const t = useT();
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
  const run = async (f: () => Promise<void>) => { setBusy(true); setErr(""); try { await f(); } catch { setErr(t("account.generic_error")); } finally { setBusy(false); } };

  const askCode = (forReset: boolean) => run(async () => {
    const r = await sendCode(phone);
    if (!r.ok) { if (r.retryAfter) setWait(r.retryAfter); return setErr(r.message ?? t("account.code_send_failed")); }
    setForgot(forReset); setMode("otp"); setCode(""); setWait(r.retryAfter ?? 60);
    setNote(r.delivery === "sms" ? t("account.otp_sms_note") : t("account.otp_test_note"));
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
          <label>{t("account.phone_label")}<span style={{ color: "#d4202c" }}> *</span>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} inputMode="tel" autoComplete="tel" dir="ltr" placeholder="01xxxxxxxxx" required style={{ ...input, textAlign: "right" }} />
          </label>
          <button style={btn} disabled={busy}>{busy ? "…" : t("account.continue")}</button>
          <p style={{ fontSize: ".85em", opacity: .7 }}>{t("account.new_account_hint")}</p>
        </form>
      )}
      {mode === "password" && (
        <form onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await loginPassword(phone, pw); if (r.ok) done(); else { setErr(r.message ?? ""); if (r.retryAfter) setWait(r.retryAfter); } }); }}>
          <p dir="ltr" style={{ textAlign: "right" }}><b>{phone}</b> <button type="button" style={link} onClick={() => { setMode("phone"); setErr(""); }}>{t("account.change")}</button></p>
          <label>{t("account.password_label")}<span style={{ color: "#d4202c" }}> *</span>
            <input type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" required autoFocus style={input} />
          </label>
          <button style={btn} disabled={busy || wait > 0}>{busy ? "…" : wait > 0 ? t("account.wait_seconds", { n: wait }) : t("account.sign_in")}</button>
          <p style={{ display: "flex", justifyContent: "space-between", gap: "1em", flexWrap: "wrap" }}>
            <button type="button" style={link} onClick={() => askCode(true)}>{t("account.forgot_password")}</button>
            <button type="button" style={link} onClick={() => askCode(false)}>{t("account.use_otp")}</button>
          </p>
        </form>
      )}
      {mode === "otp" && (
        <form onSubmit={(e) => { e.preventDefault(); run(async () => { const r = await verifyCode(phone, code, forgot); if (r.ok) done(); else setErr(r.message ?? ""); }); }}>
          <p dir="ltr" style={{ textAlign: "right" }}><b>{phone}</b> <button type="button" style={link} onClick={() => { setMode("phone"); setErr(""); }}>{t("account.change")}</button></p>
          <p>{note}{forgot ? t("account.after_login_new_password") : ""}</p>
          <label>{t("account.code_label")}<span style={{ color: "#d4202c" }}> *</span>
            <input value={code} onChange={(e) => setCode(e.target.value)} inputMode="numeric" autoComplete="one-time-code" dir="ltr" required autoFocus style={{ ...input, textAlign: "center", letterSpacing: ".4em", fontSize: "1.3em" }} />
          </label>
          <button style={btn} disabled={busy}>{busy ? "…" : t("account.confirm")}</button>
          <p><button type="button" style={link} disabled={wait > 0 || busy} onClick={() => askCode(forgot)}>{wait > 0 ? t("account.resend_after", { n: wait }) : t("account.resend")}</button></p>
        </form>
      )}
      {err && <p role="alert" style={{ color: "#b3261e", marginTop: ".6em" }}>{err}</p>}
    </div>
  );
}
