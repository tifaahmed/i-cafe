"use client";
import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { login } from "@/app/(admin)/ibusinessc/actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, undefined);
  const [show, setShow] = useState(false);
  return (
    <form action={action}>
      {state?.error && <div className="msg err" role="alert">{state.error}</div>}
      <label htmlFor="username">اسم المستخدم<span className="req" aria-hidden="true"> *</span></label>
      <input id="username" name="username" type="text" required autoComplete="username" dir="ltr" />
      <label htmlFor="password">كلمة المرور<span className="req" aria-hidden="true"> *</span></label>
      <span className="pw" dir="ltr"><input id="password" name="password" type={show ? "text" : "password"} required autoComplete="current-password" dir="ltr" /><button type="button" aria-pressed={show} aria-label={show ? "إخفاء كلمة السر" : "إظهار كلمة السر"} onClick={() => setShow(!show)}>{show ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}</button></span>
      <p style={{ marginTop: 16 }}><button className="btn" disabled={pending}>{pending ? "جارٍ الدخول…" : "دخول"}</button></p>
    </form>
  );
}
