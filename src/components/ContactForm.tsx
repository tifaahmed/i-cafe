"use client";
import { useActionState } from "react";
import { sendContact } from "@/app/(site)/contact/actions";

export default function ContactForm({ t }: { t: Record<string, string> }) {
  const [s, act, pending] = useActionState(sendContact, undefined);
  return (
    <form action={act} className="ic-contact-form" style={{ display: "grid", gap: 10, maxWidth: 520 }}>
      {s?.ok && <p role="status">{t.sent}</p>}
      {s?.error && <p role="alert" style={{ color: "#b00020" }}>{s.error}</p>}
      <label>{t.name}<input name="name" autoComplete="name" /></label>
      <label>{t.email} *<input name="email" type="email" required autoComplete="email" dir="ltr" /></label>
      <label>{t.phone}<input name="phone" type="tel" autoComplete="tel" dir="ltr" /></label>
      <label>{t.message} *<textarea name="message" required rows={5} minLength={5} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", insetInlineStart: "-9999px" }} />
      <button className="ic-btn" disabled={pending}>{pending ? t.sending : t.send}</button>
    </form>
  );
}
