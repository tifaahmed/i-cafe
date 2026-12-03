"use client";
import MediaImage from "./MediaImage";
import { useActionState } from "react";
import { Save } from "lucide-react";
import type { Field } from "@/lib/entities";

type State = { error?: string; ok?: boolean } | undefined;
export default function GroupForm({ action, fields, values }: { action: (prev: State, form: FormData) => Promise<State>; fields: Field[]; values: Record<string, string> }) {
  const [state, act, pending] = useActionState(action, undefined);
  return (
    <form action={act} encType="multipart/form-data">
      <div className="docbar"><span className="hint grow">أي تعديل هنا بيظهر في الموقع بعد الحفظ.</span><button className="btn" disabled={pending}><Save size={16} aria-hidden />{pending ? "جارٍ الحفظ…" : "حفظ ونشر"}</button></div>
      {state?.error && <div className="msg err" role="alert">{state.error}</div>}
      {state?.ok && <div className="msg ok" role="status">تم الحفظ والنشر في الموقع.</div>}
      <div className="card fields">
      {fields.map((f) => (
        <div key={f.name} className={["textarea", "markdown", "image"].includes(f.type) ? "full" : undefined}>
          <label htmlFor={f.name}>{f.label}</label>
          {f.type === "textarea" || f.type === "markdown" ? <textarea id={f.name} name={f.name} defaultValue={values[f.name] ?? ""} />
            : f.type === "image" ? (<>
                {values[f.name] ? <p><MediaImage src={values[f.name]} width={160} height={100} style={{ width: 160, height: 100 }} /></p> : null}
                <input id={f.name} name={f.name} defaultValue={values[f.name] ?? ""} dir="ltr" />
                <input name={`${f.name}__file`} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" style={{ marginTop: 6 }} />
              </>)
            : <input id={f.name} name={f.name} defaultValue={values[f.name] ?? ""} dir={f.type === "url" ? "ltr" : undefined} />}
        </div>
      ))}
      </div>
    </form>
  );
}
