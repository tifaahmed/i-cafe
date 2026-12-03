import { db } from "@/lib/db";
import { getOffers, getProducts } from "@/lib/catalog";
import { runSync } from "../../actions";
import { requirePerm } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import MediaImage from "@/components/admin/MediaImage";

const dt = (s?: string | null) => (s ? s.slice(0, 16).replace("T", " ") : "—");

export default async function Store() {
  const user = await requirePerm("ibusiness.view");
  const canSync = holds(user, "ibusiness.sync");
  const products = getProducts();
  const offers = getOffers();
  const removed = (db().prepare("SELECT (SELECT COUNT(*) FROM ext_products WHERE removed_at IS NOT NULL) p, (SELECT COUNT(*) FROM ext_offers WHERE removed_at IS NOT NULL) o").get()) as { p: number; o: number };
  const log = db().prepare("SELECT * FROM ext_sync_log ORDER BY id DESC LIMIT 12").all() as { id: number; kind: string; source: string; ok: number; count: number; changed: number; error: string | null; started_at: string; duration_ms: number }[];
  const configured = !!process.env.ICAFE_API_URL && !!process.env.ICAFE_API_KEY;
  const srcLabel: Record<string, string> = { daily: "يومي", button: "زرار", webhook: "تلقائي (تعديل في ibusiness)", startup: "تشغيل", edit: "تعديل" };
  return (
    <>
      <h1>المنتجات والعروض (من ibusiness)</h1>
      <p className="sub">دي نسخة محفوظة عندنا. الموقع بيقرأ منها بس، ومبيكلمش ibusiness عند كل زيارة. اللي بيظهر هنا هو بس اللي اتعلّم «يظهر في iCafe» هناك.</p>
      {!configured && <div className="msg err">ICAFE_API_URL / ICAFE_API_KEY غير مضبوطين.</div>}
      {canSync && <div className="card">
        <h2>تحديث الآن</h2>
        <p className="hint">التحديث بيحصل تلقائي: مرة كل يوم، وفورًا لما تعدّل/تضيف/تمسح منتج أو عرض أو طلب في ibusiness، أو من الأزرار دي.</p>
        <div className="row">
          <form action={runSync.bind(null, "all")}><button className="btn">تحديث الكل</button></form>
          <form action={runSync.bind(null, "products")}><button className="btn ghost">المنتجات فقط</button></form>
          <form action={runSync.bind(null, "categories")}><button className="btn ghost">الأقسام فقط</button></form>
          <form action={runSync.bind(null, "offers")}><button className="btn ghost">العروض فقط</button></form>
          <form action={runSync.bind(null, "orders")}><button className="btn ghost">الطلبات فقط</button></form>
        </div>
      </div>}
      <div className="card"><h2>المنتجات الظاهرة ({products.length}){removed.p ? <span className="pill warn" style={{ marginInlineStart: 8 }}>{removed.p} اتشال من الموقع</span> : null}</h2>
        <div className="scroll"><table><tbody>{products.map((p) => (
          <tr key={p.id}><td><MediaImage src={p.image} /></td><td>{p.title}</td><td>{p.productType}</td><td dir="ltr">LE {p.variants[0].price.toFixed(2)}</td><td><span className={`pill ${p.variants[0].available ? "ok" : "warn"}`}>{p.variants[0].available ? "متاح للشراء" : "غير متاح"}</span></td></tr>
        ))}{products.length === 0 && <tr><td>لا توجد منتجات معلّمة «يظهر في iCafe».</td></tr>}</tbody></table></div>
      </div>
      <div className="card"><h2>العروض الظاهرة ({offers.length}){removed.o ? <span className="pill warn" style={{ marginInlineStart: 8 }}>{removed.o} اتشال</span> : null}</h2>
        <div className="scroll"><table><tbody>{offers.map((o) => (
          <tr key={o.id}><td><MediaImage src={o.image ?? ""} /></td><td>{o.title}</td><td>{o.place}</td><td dir="ltr">{o.price != null ? `LE ${o.price.toFixed(2)}` : ""}</td></tr>
        ))}{offers.length === 0 && <tr><td>لا توجد عروض معلّمة «يظهر في iCafe».</td></tr>}</tbody></table></div>
      </div>
      <div className="card"><h2>سجل التحديثات</h2>
        <div className="scroll"><table><thead><tr><th>الوقت</th><th>النوع</th><th>المصدر</th><th>النتيجة</th><th>تغيّر</th></tr></thead><tbody>
          {log.map((l) => <tr key={l.id}><td dir="ltr">{dt(l.started_at)}</td><td>{l.kind}</td><td>{srcLabel[l.source] ?? l.source}</td><td>{l.ok ? <span className="pill ok">تم ({l.count})</span> : <span className="pill bad" title={l.error ?? ""}>فشل: {l.error}</span>}</td><td>{l.changed}</td></tr>)}
        </tbody></table></div>
      </div>
    </>
  );
}
