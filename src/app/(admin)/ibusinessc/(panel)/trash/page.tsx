import { Info, RotateCcw } from "lucide-react";
import FilterCard from "@/components/admin/FilterCard";
import { entities } from "@/lib/entities";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { listRows } from "@/lib/crud";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { fmtDateTime } from "@/lib/datetime";
import { deleteForeverEntity, restoreEntity } from "../../actions";

export default async function Trash({ searchParams }: { searchParams: Promise<{ table?: string; q?: string }> }) {
  const { table, q } = await searchParams;
  const user = await requirePerm("trash.view");
  const all = entities.filter((e) => holds(user, `${e.perm}.view`)).map((e) => ({ e, rows: listRows(e, true) })).filter((g) => g.rows.length);
  const needle = q?.trim().toLowerCase() ?? "";
  const groups = all.filter((g) => !table || g.e.key === table).map((g) => ({ e: g.e, rows: g.rows.filter((r) => !needle || String(r[g.e.title] ?? "").toLowerCase().includes(needle)) })).filter((g) => g.rows.length);
  const total = groups.reduce((n, g) => n + g.rows.length, 0);
  return (
    <>
      <div className="pagehead"><h1>سلة المحذوفات<span className="info" title="اللي بتمسحه بيجي هنا الأول، والاسترجاع بيرجّعه زي ما كان."><Info size={18} aria-label="اللي بتمسحه بيجي هنا الأول" /></span></h1></div>
      <FilterCard id="filters" base="/ibusinessc/trash" total={total} active={(table ? 1 : 0) + (needle ? 1 : 0)}>
        <label>الجدول<select name="table" defaultValue={table ?? ""}><option value="">كل الجداول</option>{all.map(({ e, rows }) => <option key={e.key} value={e.key}>{e.plural} ({rows.length})</option>)}</select></label>
        <label>بحث<input type="search" name="q" defaultValue={q ?? ""} placeholder="ابحث بالاسم…" /></label>
      </FilterCard>
      {groups.length === 0 && <div className="card">{all.length ? "مفيش نتائج بالفلتر ده." : "السلة فاضية."}</div>}
      {groups.map(({ e, rows }) => (
        <div className="tablecard scroll" key={e.key}>
          <h2 className="tablehead">{e.plural} ({rows.length})</h2>
          <table className="rtable"><tbody>
            {rows.map((r) => (
              <tr key={String(r.id)}><td data-label="الاسم"><b className="long">{String(r[e.title])}</b></td><td data-label="اتحذف" className="date">{fmtDateTime(String(r.deleted_at))}</td>
                <td className="last"><div className="acts">
                {holds(user, `${e.perm}.restore`) && <form action={restoreEntity.bind(null, e.key, Number(r.id))}><button className="btn view sm"><RotateCcw size={14} aria-hidden />استرجاع</button></form>}
                {holds(user, `${e.perm}.delete`) && <ConfirmForm action={deleteForeverEntity.bind(null, e.key, Number(r.id))} label="حذف نهائي" message={`هيتمسح «${String(r[e.title])}» نهائيًا ومفيش رجوع.`} />}
              </div></td></tr>
            ))}
          </tbody></table>
        </div>
      ))}
    </>
  );
}
