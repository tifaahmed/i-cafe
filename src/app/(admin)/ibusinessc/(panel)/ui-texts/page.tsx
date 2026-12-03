import { Info } from "lucide-react";
import FilterCard from "@/components/admin/FilterCard";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { listUiTexts } from "@/lib/ui-admin";
import { resetUiTextAction, saveUiTextAction } from "../../ui-actions";

export const dynamic = "force-dynamic";
export default async function UiTexts({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const me = await requirePerm("uitexts.view");
  const { q } = await searchParams;
  const rows = listUiTexts(q);
  const canEdit = holds(me, "uitexts.edit");
  const groups = [...new Set(rows.map((r) => r.group))];
  return (
    <>
      <div className="pagehead"><h1>نصوص الواجهة<span className="info" title="كل زرار ورسالة في الموقع. «الأصلي» يرجّع النص الأول."><Info size={18} aria-label="كل زرار ورسالة في الموقع" /></span></h1></div>
      <FilterCard id="filters" base="/ibusinessc/ui-texts" total={rows.length} active={q ? 1 : 0}>
        <label>بحث<input type="search" name="q" defaultValue={q ?? ""} placeholder="ابحث في النصوص أو أسمائها" /></label>
      </FilterCard>
      {rows.length === 0 && <div className="card">مفيش نتائج.</div>}
      {groups.map((g) => (
        <div className="card" key={g}><h2>{g}</h2>
          {rows.filter((r) => r.group === g).map((r) => (
            <div key={r.key} className="row" style={{ alignItems: "flex-end", marginBottom: 8 }}>
              <form action={saveUiTextAction.bind(null, r.key)} className="row" style={{ flex: 1 }}>
                <label style={{ flex: 1 }}><span className="hint" dir="ltr">{r.key}</span><input name="value" defaultValue={r.value} disabled={!canEdit} maxLength={600} /></label>
                {canEdit && <button className="btn sm">حفظ</button>}
              </form>
              {canEdit && r.custom && <form action={resetUiTextAction.bind(null, r.key)}><button className="btn ghost sm" title={r.def}>الأصلي</button></form>}
            </div>
          ))}
        </div>
      ))}
    </>
  );
}
