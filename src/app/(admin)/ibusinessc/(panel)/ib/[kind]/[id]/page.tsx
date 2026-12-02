import { notFound } from "next/navigation";
import { requirePerm } from "@/lib/auth";
import { IB, getIb, isKind } from "@/lib/ib-view";
import { fmtDateTime } from "@/lib/datetime";

export const dynamic = "force-dynamic";
const SECRET = /(password|token|hash|secret|key|cost|profit|admin_note|ip_address|user_agent)/i;
const flat = (d: unknown, p = ""): [string, string][] =>
  d && typeof d === "object" && !Array.isArray(d)
    ? Object.entries(d as object).flatMap(([k, v]) => (SECRET.test(k) ? [] : flat(v, p ? `${p}.${k}` : k)))
    : [[p, Array.isArray(d) ? `${d.length} عنصر` : d == null ? "—" : String(d).replace(/<[^>]*>/g, " ").slice(0, 400)]];

export default async function IbOne({ params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  if (!isKind(kind)) notFound();
  await requirePerm(IB[kind].perm);
  const r = getIb(kind, Number(id));
  if (!r) notFound();
  return (
    <>
      <h1>{IB[kind].one}: {IB[kind].title(r.d)} <span className="pill">للعرض فقط</span></h1>
      <p className="sub"><a href={`/ibusinessc/ib/${kind}`}>← {IB[kind].label}</a> · آخر مزامنة {fmtDateTime(r.fetched_at)}{r.removed_at ? ` · اتشال من الموقع ${fmtDateTime(r.removed_at)}` : ""}</p>
      <div className="card" style={{ overflowX: "auto" }}><table><tbody>
        {flat(r.d).map(([k, v]) => <tr key={k}><th scope="row" dir="ltr" style={{ textAlign: "right" }}>{k}</th><td>{v}</td></tr>)}
      </tbody></table></div>
    </>
  );
}
