import { db } from "@/lib/db";

export default function Audit() {
  const rows = db().prepare("SELECT a.*, u.email FROM audit_log a LEFT JOIN admin_users u ON u.id = a.user_id ORDER BY a.id DESC LIMIT 200").all() as { id: number; email: string | null; action: string; entity: string; entity_id: string | null; at: string }[];
  return (
    <>
      <h1>سجل المراجعة</h1>
      <p className="sub">آخر 200 عملية: مين عمل إيه ومتى.</p>
      <div className="card" style={{ overflowX: "auto" }}>
        <table><thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>الجدول</th><th>#</th></tr></thead><tbody>
          {rows.map((r) => <tr key={r.id}><td dir="ltr">{r.at.slice(0, 19).replace("T", " ")}</td><td>{r.email ?? "—"}</td><td>{r.action}</td><td>{r.entity}</td><td>{r.entity_id}</td></tr>)}
        </tbody></table>
      </div>
    </>
  );
}
