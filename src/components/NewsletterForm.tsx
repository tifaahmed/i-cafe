"use client";
import { useActionState } from "react";
import { subscribe } from "@/app/(site)/contact/actions";

export default function NewsletterForm({ t }: { t: Record<string, string> }) {
  const [s, act, pending] = useActionState(subscribe, undefined);
  return (
    <form className="ic-newsletter__form" action={act}>
      <label className="sr-only" htmlFor="nl-email">{t.email}</label>
      <div className="ic-footer-v11__email-row">
        <input id="nl-email" name="email" type="email" placeholder={t.placeholder} autoComplete="email" required aria-describedby="nl-text" dir="rtl" />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", insetInlineStart: "-9999px" }} />
        <button type="submit" disabled={pending}>{t.button}</button>
      </div>
      {s?.ok && <p role="status">{t.thanks}</p>}
      {s?.error && <p role="alert">{s.error}</p>}
    </form>
  );
}
