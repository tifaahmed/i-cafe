import { entities } from "@/lib/entities";
import { listRows } from "@/lib/crud";
import { restoreEntity } from "../../actions";

export default function Trash() {
  const groups = entities.map((e) => ({ e, rows: listRows(e, true) })).filter((g) => g.rows.length);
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
              <tr key={String(r.id)}><td>{String(r[e.title])}</td><td>{String(r.deleted_at).slice(0, 16).replace("T", " ")}</td>
                <td><form action={restoreEntity.bind(null, e.key, Number(r.id))}><button className="btn sm">استرجاع</button></form></td></tr>
            ))}
          </tbody></table>
        </div>
      ))}
    </>
  );
}
