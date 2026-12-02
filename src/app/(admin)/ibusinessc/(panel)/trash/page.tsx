import { entities } from "@/lib/entities";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { listRows } from "@/lib/crud";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { fmtDateTime } from "@/lib/datetime";
import { deleteForeverEntity, restoreEntity } from "../../actions";

export default async function Trash() {
  const user = await requirePerm("trash.view");
  const groups = entities.filter((e) => holds(user, `${e.perm}.view`)).map((e) => ({ e, rows: listRows(e, true) })).filter((g) => g.rows.length);
  return (
    <>
      <h1>سلة المحذوفات</h1>
      <p className="sub">اللي بتمسحه بيجي هنا الأول. الاسترجاع بيرجّعه زي ما كان.</p>
      {groups.length === 0 && <div className="card">السلة فاضية.</div>}
      {groups.map(({ e, rows }) => (
        <div className="card" key={e.key}>
          <h2>{e.plural} ({rows.length})</h2>
          <table><tbody>
            {rows.map((r) => (
              <tr key={String(r.id)}><td>{String(r[e.title])}</td><td>{fmtDateTime(String(r.deleted_at))}</td>
                <td><div className="row">
                {holds(user, `${e.perm}.restore`) && <form action={restoreEntity.bind(null, e.key, Number(r.id))}><button className="btn sm">استرجاع</button></form>}
                {holds(user, `${e.perm}.delete`) && <ConfirmForm action={deleteForeverEntity.bind(null, e.key, Number(r.id))} label="حذف نهائي" message={`هيتمسح «${String(r[e.title])}» نهائيًا ومفيش رجوع.`} />}
              </div></td></tr>
            ))}
          </tbody></table>
        </div>
      ))}
    </>
  );
}
