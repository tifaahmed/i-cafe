import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { IB, isKind, listIb } from "@/lib/ib-view";
import { fmtDateTime } from "@/lib/datetime";

export const dynamic = "force-dynamic";
export default async function IbList({ params, searchParams }: { params: Promise<{ kind: string }>; searchParams: Promise<{ q?: string; page?: string; removed?: string }> }) {
  const { kind } = await params;
  if (!isKind(kind)) notFound();
  await requirePerm(IB[kind].perm);
  const sp = await searchParams;
  const removed = sp.removed === "1";
  const def = IB[kind];
  const r = listIb(kind, { q: sp.q, page: Number(sp.page) || 1, removed });
  const base = `/ibusinessc/ib/${kind}`;
  const qsx = (o: Record<string, string>) => "?" + new URLSearchParams({ ...(sp.q ? { q: sp.q } : {}), ...(removed ? { removed: "1" } : {}), ...o }).toString();
  return (
    <>
      <h1>{def.label} <span className="pill">للعرض فقط</span></h1>
      <p className="sub">نسخة من ibusiness. التعديل بيتم هناك، وهنا بتشوف بس. {r.liveCount} ظاهر{r.removedCount ? ` · ${r.removedCount} اتشال` : ""}.</p>
      <div className="row" style={{ marginBottom: 12 }}>
        <a className={`btn ghost sm${!removed ? " on" : ""}`} href={base}>الحالي <b>{r.liveCount}</b></a>
        <a className={`btn ghost sm${removed ? " on" : ""}`} href={`${base}?removed=1`}>اللي اتشال <b>{r.removedCount}</b></a>
        <form method="get" className="row">{removed && <input type="hidden" name="removed" value="1" />}<input type="search" name="q" defaultValue={sp.q ?? ""} placeholder="ابحث…" aria-label="بحث" /><button className="btn">بحث</button></form>
      </div>
      <div className="card" style={{ overflowX: "auto" }}>
        <table><thead><tr>{def.cols.map((c) => <th key={c.key}>{c.label}</th>)}<th /></tr></thead><tbody>
          {r.rows.map((x) => <tr key={x.id}>{def.cols.map((c) => <td key={c.key}>{x.cells[c.key]}</td>)}<td><a className="btn ghost sm" href={`${base}/${x.id}`}>عرض</a></td></tr>)}
          {r.rows.length === 0 && <tr><td colSpan={def.cols.length + 1}>{kind === "orders" ? "مفيش طلبات من الموقع لسه." : "مفيش نتائج."}</td></tr>}
        </tbody></table>
      </div>
      {r.pages > 1 && <div className="row" style={{ marginTop: 12 }}>{r.page > 1 && <a className="btn ghost sm" href={base + qsx({ page: String(r.page - 1) })}>السابق</a>}<span className="hint">صفحة {r.page} من {r.pages}</span>{r.page < r.pages && <a className="btn ghost sm" href={base + qsx({ page: String(r.page + 1) })}>التالي</a>}</div>}
      <p className="hint">آخر مزامنة: {fmtDateTime(r.rows[0]?.fetched_at)}</p>
    </>
  );
}
