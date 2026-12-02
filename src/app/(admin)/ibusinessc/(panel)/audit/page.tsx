import { db } from "@/lib/db";
import { requirePerm } from "@/lib/auth";
import { entities } from "@/lib/entities";

export const dynamic = "force-dynamic";
type Row = { id: number; who: string | null; action: string; entity: string; entity_id: string | null; at: string; detail: string | null };
const actions = ["create", "update", "trash", "restore", "publish", "unpublish", "move", "login", "sync", "password_change", "disable", "enable", "resolve", "reopen"];

export default async function Audit({ searchParams }: { searchParams: Promise<{ entity?: string; action?: string; who?: string; page?: string }> }) {
  await requirePerm("audit.view");
  const sp = await searchParams;
  const where: string[] = []; const args: (string | number)[] = [];
  if (sp.entity) { where.push("a.entity = ?"); args.push(sp.entity); }
  if (sp.action) { where.push("a.action = ?"); args.push(sp.action); }
  if (sp.who) { where.push("u.username = ?"); args.push(sp.who); }
  const w = where.length ? "WHERE " + where.join(" AND ") : "";
  const perPage = 50, page = Math.max(1, Number(sp.page) || 1);
  const total = (db().prepare(`SELECT COUNT(*) c FROM audit_log a LEFT JOIN admin_users u ON u.id = a.user_id ${w}`).get(...args) as { c: number }).c;
  const rows = db().prepare(`SELECT a.id, COALESCE(u.username, u.email) who, a.action, a.entity, a.entity_id, a.at, a.detail FROM audit_log a LEFT JOIN admin_users u ON u.id = a.user_id ${w} ORDER BY a.id DESC LIMIT ? OFFSET ?`).all(...args, perPage, (page - 1) * perPage) as Row[];
  const users = db().prepare("SELECT username FROM admin_users ORDER BY username").all() as { username: string }[];
  const tables = [...new Set((db().prepare("SELECT DISTINCT entity FROM audit_log").all() as { entity: string }[]).map((r) => r.entity))];
  const label = (t: string) => entities.find((e) => e.table === t)?.plural ?? t;
  const q = (extra: Record<string, string>) => "?" + new URLSearchParams({ ...(sp as Record<string, string>), ...extra }).toString();
  const pages = Math.max(1, Math.ceil(total / perPage));
  return (
    <>
      <h1>سجل المراجعة</h1>
      <p className="sub">{total} عملية. مين عمل إيه ومتى، وكل تعديل من ← إلى. السجل بيتضاف له بس، ومحدش يعدّله أو يمسحه.</p>
      <form className="row" method="get" style={{ marginBottom: 12 }}>
        <select name="entity" defaultValue={sp.entity ?? ""} aria-label="الجدول" style={{ maxWidth: 220 }}><option value="">كل الجداول</option>{tables.map((t) => <option key={t} value={t}>{label(t)}</option>)}</select>
        <select name="action" defaultValue={sp.action ?? ""} aria-label="العملية" style={{ maxWidth: 180 }}><option value="">كل العمليات</option>{actions.map((a) => <option key={a} value={a}>{a}</option>)}</select>
        <select name="who" defaultValue={sp.who ?? ""} aria-label="المستخدم" style={{ maxWidth: 180 }}><option value="">كل المستخدمين</option>{users.map((u) => <option key={u.username} value={u.username}>{u.username}</option>)}</select>
        <button className="btn ghost">تطبيق</button>
      </form>
      <div className="card" style={{ overflowX: "auto" }}>
        <table><thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>الجدول</th><th>#</th><th>التفاصيل</th></tr></thead><tbody>
          {rows.map((r) => {
            let d: { before?: Record<string, unknown>; after?: Record<string, unknown> } = {};
            try { d = r.detail ? JSON.parse(r.detail) : {}; } catch { /* legacy */ }
            const ch = r.action === "update" && d.before && d.after ? Object.keys(d.after).filter((k) => String(d.before![k] ?? "") !== String(d.after![k] ?? "")) : [];
            return (
              <tr key={r.id}><td dir="ltr" style={{ textAlign: "right", whiteSpace: "nowrap" }}>{r.at.slice(0, 19).replace("T", " ")}</td><td dir="ltr" style={{ textAlign: "right" }}>{r.who ?? "—"}</td><td>{r.action}</td><td>{label(r.entity)}</td><td>{r.entity_id}</td>
                <td style={{ maxWidth: 420 }}>{ch.length ? <details><summary>{ch.length} حقل اتغيّر</summary><ul style={{ paddingInlineStart: 18, margin: "4px 0" }}>{ch.map((k) => <li key={k}><b>{k}:</b> <span style={{ opacity: .7 }}>{String(d.before![k] ?? "—").slice(0, 120)}</span> ← {String(d.after![k] ?? "—").slice(0, 120)}</li>)}</ul></details> : ""}</td></tr>
            );
          })}
          {rows.length === 0 && <tr><td colSpan={6}>مفيش عمليات بالفلتر ده.</td></tr>}
        </tbody></table>
      </div>
      {pages > 1 && <div className="row" style={{ marginTop: 12 }}>{page > 1 && <a className="btn ghost sm" href={q({ page: String(page - 1) })}>السابق</a>}<span className="hint">صفحة {page} من {pages}</span>{page < pages && <a className="btn ghost sm" href={q({ page: String(page + 1) })}>التالي</a>}</div>}
    </>
  );
}
