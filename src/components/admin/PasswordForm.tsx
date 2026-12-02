"use client";
import { useActionState } from "react";
import { changePasswordAction } from "@/app/(admin)/ibusinessc/users-actions";

export default function PasswordForm() {
  const [s, action, pending] = useActionState(changePasswordAction, undefined);
  return (
    <form action={action}>
      {s?.error && <div className="msg err" role="alert">{s.error}</div>}
      {s?.ok && <div className="msg ok" role="status">اتغيّرت كلمة المرور.</div>}
      <label htmlFor="current">كلمة المرور الحالية<span className="req" aria-hidden="true"> *</span></label>
      <input id="current" name="current" type="password" required autoComplete="current-password" dir="ltr" />
      <label htmlFor="next">كلمة المرور الجديدة<span className="req" aria-hidden="true"> *</span></label>
      <input id="next" name="next" type="password" required minLength={10} autoComplete="new-password" dir="ltr" />
      <label htmlFor="confirm">تأكيد كلمة المرور<span className="req" aria-hidden="true"> *</span></label>
      <input id="confirm" name="confirm" type="password" required minLength={10} autoComplete="new-password" dir="ltr" />
      <p style={{ marginTop: 16 }}><button className="btn" disabled={pending}>{pending ? "جارٍ الحفظ…" : "تغيير كلمة المرور"}</button></p>
    </form>
  );
}
