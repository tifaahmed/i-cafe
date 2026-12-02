import { db } from "./db";
import { openProblemCount } from "./errors";
import { newMessageCount } from "./ui-admin";
import { getOtpPolicy } from "./sync";
import { holds, type Holder } from "./permissions";

export type Alert = { level: "bad" | "warn" | "info"; text: string; href: string };
/** What needs a person's eyes right now — only things the viewer may open. */
export function attentionFor(user: Holder): Alert[] {
  const out: Alert[] = [];
  const d = db();
  if (holds(user, "errors.view")) { const n = openProblemCount(); if (n) out.push({ level: "bad", text: `${n} مشكلة مفتوحة في سجل الأخطاء`, href: "/ibusinessc/errors" }); }
  if (holds(user, "messages.view")) { const n = newMessageCount(); if (n) out.push({ level: "warn", text: `${n} رسالة جديدة من الموقع`, href: "/ibusinessc/messages" }); }
  if (holds(user, "ibusiness.view")) {
    const last = d.prepare("SELECT ok, error, started_at, kind FROM ext_sync_log ORDER BY id DESC LIMIT 1").get() as { ok: number; error: string | null; started_at: string; kind: string } | undefined;
    if (!last) out.push({ level: "warn", text: "لسه ما حصلتش مزامنة مع ibusiness", href: "/ibusinessc/store" });
    else if (!last.ok) out.push({ level: "bad", text: `آخر مزامنة (${last.kind}) فشلت: ${last.error ?? ""}`.slice(0, 160), href: "/ibusinessc/store" });
    else if (Date.now() - new Date(last.started_at).getTime() > 48 * 3600_000) out.push({ level: "warn", text: "المزامنة مع ibusiness متأخرة أكتر من يومين", href: "/ibusinessc/store" });
  }
  if (holds(user, "otp.view")) {
    const o = getOtpPolicy();
    if (o && (o.fixed_code_set || o.master.active || o.members_with_fixed_code > 0 || !o.delivers_by_sms)) out.push({ level: "warn", text: "في ibusiness استثناء شغال في كود التحقق (كود ثابت أو إرسال متوقف)", href: "/ibusinessc/otp" });
  }
  if (holds(user, "trash.view")) { const n = ["nav_links", "faq_items", "home_tiles", "service_items", "pages", "redirects", "contact_channels", "custom_scripts"].reduce((s, t) => s + (d.prepare(`SELECT COUNT(*) c FROM ${t} WHERE deleted_at IS NOT NULL`).get() as { c: number }).c, 0); if (n) out.push({ level: "info", text: `${n} عنصر في سلة المحذوفات`, href: "/ibusinessc/trash" }); }
  return out;
}
