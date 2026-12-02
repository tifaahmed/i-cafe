"use client";
import { useActionState } from "react";
import { login } from "@/app/(admin)/ibusinessc/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  return (
    <form action={action}>
      {state?.error && <div className="msg err" role="alert">{state.error}</div>}
      <label htmlFor="username">اسم المستخدم<span className="req" aria-hidden="true"> *</span></label>
      <input id="username" name="username" type="text" required autoComplete="username" dir="ltr" />
      <label htmlFor="password">كلمة المرور<span className="req" aria-hidden="true"> *</span></label>
      <input id="password" name="password" type="password" required autoComplete="current-password" dir="ltr" />
      <p style={{ marginTop: 16 }}><button className="btn" disabled={pending}>{pending ? "جارٍ الدخول…" : "دخول"}</button></p>
    </form>
  );
}
