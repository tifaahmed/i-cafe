"use client";
import { useActionState, useState } from "react";
import { saveRoleAction } from "@/app/(admin)/ibusinessc/users-actions";

type Res = { key: string; label: string; verbs: string[]; group: string };
export default function RoleForm({ id, name, resources, verbLabel, selected, held, locked }: { id: number | null; name: string; resources: Res[]; verbLabel: Record<string, string>; selected: string[]; held: string[]; locked: boolean }) {
  const [state, action, pending] = useActionState(saveRoleAction.bind(null, id), undefined);
  const [sel, setSel] = useState(new Set(selected));
  const holdSet = new Set(held);
  const toggle = (p: string) => setSel((s) => { const n = new Set(s); if (n.has(p)) n.delete(p); else n.add(p); return n; });
  const groups = [...new Set(resources.map((r) => r.group))];
  return (
    <form action={action}>
      {state?.error && <div className="msg err" role="alert">{state.error}</div>}
      <label htmlFor="name">اسم الدور<span className="req" aria-hidden="true"> *</span></label>
      <input id="name" name="name" type="text" required defaultValue={name} disabled={locked} />
      {groups.map((g) => (
        <div className="card" key={g} style={{ marginTop: 14 }}>
          <h2>{g}</h2>
          <div style={{ overflowX: "auto" }}>
            <table>
              <tbody>
                {resources.filter((r) => r.group === g).map((r) => (
                  <tr key={r.key}>
                    <th scope="row" style={{ whiteSpace: "nowrap" }}>{r.label}</th>
                    {r.verbs.map((v) => {
                      const p = `${r.key}.${v}`;
                      const can = holdSet.has(p);
                      return (
                        <td key={v}>
                          <label className="opts" style={{ margin: 0 }}>
                            <input type="checkbox" name="perm" value={p} checked={sel.has(p)} onChange={() => toggle(p)} disabled={locked || !can} title={can ? "" : "مش معاك الصلاحية دي"} />
                            <span>{verbLabel[v]}</span>
                          </label>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      {!locked && <p style={{ marginTop: 16 }}><button className="btn" disabled={pending}>{pending ? "جارٍ الحفظ…" : "حفظ الدور"}</button> <a className="btn ghost" href="/ibusinessc/roles">رجوع</a></p>}
    </form>
  );
}
