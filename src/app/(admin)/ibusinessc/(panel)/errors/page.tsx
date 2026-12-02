import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { listProblems } from "@/lib/errors";
import ConfirmForm from "@/components/admin/ConfirmForm";
import { deleteErrorAction, deleteSolvedAction, resolveAction } from "../../errors-actions";

export const dynamic = "force-dynamic";
const dt = (s?: string | null) => (s ? s.slice(0, 16).replace("T", " ") : "—");
const srcLabel: Record<string, string> = { server: "السيرفر", browser: "المتصفح", action: "عملية حفظ" };

export default async function Errors({ searchParams }: { searchParams: Promise<{ show?: string; q?: string }> }) {
  const me = await requirePerm("errors.view");
  const { show = "open", q } = await searchParams;
  const rows = listProblems({ resolved: show === "all" ? undefined : show === "solved", q: q?.trim() || undefined });
  const canEdit = holds(me, "errors.edit"), canDelete = holds(me, "errors.delete");
  return (
    <>
      <h1>سجل الأخطاء</h1>
      <p className="sub">كل مشكلة مختلفة في سطر واحد بعدد تكرارها. لو اتحلّت ورجعت تاني بتتفتح لوحدها. اللي ما اتكررش 14 يوم بيتمسح.</p>
      <form className="row" method="get" style={{ marginBottom: 12 }}>
        <div className="opts" role="group" aria-label="الحالة">
          {([["open", "محتاجة حل"], ["solved", "اتحلّت"], ["all", "الكل"]] as const).map(([v, l]) => <label key={v}><input type="radio" name="show" value={v} defaultChecked={show === v} /><span>{l}</span></label>)}
        </div>
        <input type="text" name="q" defaultValue={q ?? ""} placeholder="ابحث في نص المشكلة" style={{ maxWidth: 320 }} />
        <button className="btn ghost">تطبيق</button>
        
      </form>
      {canDelete && <div style={{ marginBottom: 12 }}><ConfirmForm action={deleteSolvedAction} label="احذف المحلول" message="هتتمسح كل المشاكل اللي اتعلّمت «تم الحل» نهائيًا. مفيش رجوع." className="btn danger" /></div>}
      <div className="card" style={{ overflowX: "auto" }}>
        <table>
          <thead><tr><th>المشكلة</th><th>المصدر</th><th>المرات</th><th>أول مرة</th><th>آخر مرة</th><th>الحالة</th><th /></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className={r.resolved ? "off" : ""}>
                <td style={{ maxWidth: 520 }}><details><summary style={{ cursor: "pointer", overflowWrap: "anywhere" }}>{r.message}</summary>{r.url && <p dir="ltr" className="hint">{r.url}</p>}{r.detail && <pre dir="ltr" style={{ whiteSpace: "pre-wrap", fontSize: 12, overflowWrap: "anywhere" }}>{r.detail}</pre>}</details></td>
                <td>{srcLabel[r.source] ?? r.source}</td><td>{r.count}</td><td dir="ltr" style={{ textAlign: "right" }}>{dt(r.first_at)}</td><td dir="ltr" style={{ textAlign: "right" }}>{dt(r.last_at)}</td>
                <td><span className={`pill ${r.resolved ? "ok" : "bad"}`}>{r.resolved ? "اتحلّت" : "مفتوحة"}</span></td>
                <td><div className="row">
                  {canEdit && <form action={resolveAction.bind(null, r.id, !r.resolved)}><button className="btn ghost sm">{r.resolved ? "إعادة فتح" : "تم الحل"}</button></form>}
                  {canDelete && <ConfirmForm action={deleteErrorAction.bind(null, r.id)} label="حذف" message="هيتمسح السطر ده نهائيًا من سجل الأخطاء." />}
                </div></td>
              </tr>
            ))}
            {rows.length === 0 && <tr><td colSpan={7}>مفيش مشاكل هنا. 👌</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
