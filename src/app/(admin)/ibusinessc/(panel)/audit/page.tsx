import { db } from "@/lib/db";
import { Info } from "lucide-react";
import FilterCard from "@/components/admin/FilterCard";
import { fmtDateTime } from "@/lib/datetime";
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
      <div className="pagehead"><h1>سجل المراجعة<span className="info" title="مين عمل إيه ومتى. السجل بيتضاف له بس، ومحدش يعدّله أو يمسحه."><Info size={18} aria-label="مين عمل إيه ومتى. السجل بيتضاف له بس." /></span></h1></div>
      <FilterCard id="filters" base="/ibusinessc/audit" total={total} active={[sp.entity, sp.action, sp.who].filter(Boolean).length} actions={(sp.entity || sp.action || sp.who) && <a className="btn ghost sm" href="/ibusinessc/audit">مسح الكل</a>}>
        <label>الجدول<select name="entity" defaultValue={sp.entity ?? ""}><option value="">كل الجداول</option>{tables.map((t) => <option key={t} value={t}>{label(t)}</option>)}</select></label>
        <label>العملية<select name="action" defaultValue={sp.action ?? ""}><option value="">كل العمليات</option>{actions.map((a) => <option key={a} value={a}>{a}</option>)}</select></label>
        <label>المستخدم<select name="who" defaultValue={sp.who ?? ""}><option value="">كل المستخدمين</option>{users.map((u) => <option key={u.username} value={u.username}>{u.username}</option>)}</select></label>
      </FilterCard>
      <div className="tablecard scroll">
        <table className="rtable"><thead><tr><th>الوقت</th><th>المستخدم</th><th>العملية</th><th>الجدول</th><th>#</th><th>التفاصيل</th></tr></thead><tbody>
          {rows.map((r) => {
            let d: { before?: Record<string, unknown>; after?: Record<string, unknown> } = {};
            try { d = r.detail ? JSON.parse(r.detail) : {}; } catch { /* legacy */ }
            const ch = r.action === "update" && d.before && d.after ? Object.keys(d.after).filter((k) => String(d.before![k] ?? "") !== String(d.after![k] ?? "")) : [];
            return (
              <tr key={r.id}><td data-label="الوقت" className="date">{fmtDateTime(r.at)}</td><td data-label="المستخدم">{r.who ?? "—"}</td><td data-label="العملية"><span className="pill">{r.action}</span></td><td data-label="الجدول">{label(r.entity)}</td><td data-label="#">{r.entity_id}</td>
                <td data-label="التفاصيل" style={{ maxWidth: 420 }}>{ch.length ? <details><summary>{ch.length} حقل اتغيّر</summary><ul style={{ paddingInlineStart: 18, margin: "4px 0" }}>{ch.map((k) => <li key={k}><b>{k}:</b> <span style={{ opacity: .7 }}>{String(d.before![k] ?? "—").slice(0, 120)}</span> ← {String(d.after![k] ?? "—").slice(0, 120)}</li>)}</ul></details> : ""}</td></tr>
            );
          })}
          {rows.length === 0 && <tr><td colSpan={6}>مفيش عمليات بالفلتر ده.</td></tr>}
        </tbody></table>
      </div>
      {pages > 1 && <div className="row" style={{ marginTop: 12 }}>{page > 1 && <a className="btn ghost sm" href={q({ page: String(page - 1) })}>السابق</a>}<span className="hint">صفحة {page} من {pages}</span>{page < pages && <a className="btn ghost sm" href={q({ page: String(page + 1) })}>التالي</a>}</div>}
    </>
  );
}
