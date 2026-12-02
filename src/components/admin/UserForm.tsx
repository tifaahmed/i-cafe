"use client";
import { useActionState } from "react";
import { saveUserAction } from "@/app/(admin)/ibusinessc/users-actions";

type R = { id: number; name: string; slug: string };
export default function UserForm({ id, values, roles, mine }: { id: number | null; values: { username: string; name: string; email: string; roleIds: number[] }; roles: R[]; mine: boolean }) {
  const [state, action, pending] = useActionState(saveUserAction.bind(null, id), undefined);
  return (
    <form action={action}>
      {state?.error && <div className="msg err" role="alert">{state.error}</div>}
      <label htmlFor="username">اسم المستخدم<span className="req" aria-hidden="true"> *</span></label>
      <input id="username" name="username" type="text" required defaultValue={values.username} dir="ltr" autoComplete="off" />
      <p className="hint">بيدخل بيه اللوحة. حروف إنجليزية صغيرة وأرقام.</p>
      <label htmlFor="name">الاسم<span className="req" aria-hidden="true"> *</span></label>
      <input id="name" name="name" type="text" required defaultValue={values.name} />
      <label htmlFor="email">البريد الإلكتروني (اختياري)</label>
      <input id="email" name="email" type="email" defaultValue={values.email} dir="ltr" />
      <label htmlFor="password">كلمة المرور{id ? " (سيبها فاضية عشان ما تتغيّرش)" : ""}{!id && <span className="req" aria-hidden="true"> *</span>}</label>
      <input id="password" name="password" type="password" required={!id} minLength={10} autoComplete="new-password" dir="ltr" />
      <p className="hint">10 أحرف على الأقل.</p>
      <label>الأدوار<span className="req" aria-hidden="true"> *</span></label>
      <div className="opts">
        {roles.map((r) => <label key={r.id}><input type="checkbox" name="roles" value={r.id} defaultChecked={values.roleIds.includes(r.id)} disabled={mine && values.roleIds.includes(r.id)} /><span>{r.name}</span></label>)}
      </div>
      {mine && <p className="hint">ما تقدرش تغيّر أدوارك بنفسك.</p>}
      <p style={{ marginTop: 16 }}><button className="btn" disabled={pending}>{pending ? "جارٍ الحفظ…" : "حفظ"}</button> <a className="btn ghost" href="/ibusinessc/users">رجوع</a></p>
    </form>
  );
}
