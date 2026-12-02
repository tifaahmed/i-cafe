import { entities, groupsDef } from "./entities";
import { holds, type Holder } from "./permissions";

export type Place = { id: string; title: string; group: string; href: string; kind: "page" | "add" | "trash"; keywords: string };

/** One list drives the sidebar AND the "where do you want to work?" search, so a new page appears in both. */
export function places(user?: Holder): Place[] {
  const ok = (perm: string) => !user || holds(user, perm);
  const out: Place[] = [{ id: "home", title: "الرئيسية", group: "عام", href: "/ibusinessc", kind: "page", keywords: "dashboard لوحة التحكم home بحث" }];
  for (const e of entities) {
    if (ok(`${e.perm}.view`)) out.push({ id: `e-${e.key}`, title: e.plural, group: "محتوى الموقع", href: `/ibusinessc/e/${e.key}`, kind: "page", keywords: `${e.label} ${e.plural} ${e.key} list قائمة` });
    if (ok(`${e.perm}.create`)) out.push({ id: `add-${e.key}`, title: `إضافة ${e.label}`, group: "محتوى الموقع", href: `/ibusinessc/e/${e.key}/new`, kind: "add", keywords: `${e.label} add new create اضافة جديد انشاء` });
  }
  if (ok("texts.edit")) for (const g of groupsDef) out.push({ id: `g-${g.key}`, title: g.label, group: "نصوص وصور الموقع", href: `/ibusinessc/settings/${g.key}`, kind: "page", keywords: `${g.key} نصوص صور عنوان edit text` });
  if (ok("ibusiness.view")) out.push({ id: "store", title: "المنتجات والعروض والمزامنة", group: "المتجر", href: "/ibusinessc/store", kind: "page", keywords: "products offers sync منتجات عروض طلبات مزامنة تحديث ibusiness" });
  if (ok("ibusiness.view")) for (const [k, t, kw] of [["products", "المنتجات", "products items منتجات اصناف"], ["categories", "أقسام المنتجات", "categories اقسام"], ["offers", "العروض", "offers عروض خصومات"], ["orders", "الطلبات", "orders طلبات اوردر اوردرات"]] as const) out.push({ id: `ib-${k}`, title: t, group: "المتجر", href: `/ibusinessc/ib/${k}`, kind: "page", keywords: kw });
  if (ok("otp.view")) out.push({ id: "otp", title: "إعدادات الـ OTP (من ibusiness)", group: "المتجر", href: "/ibusinessc/otp", kind: "page", keywords: "otp sms code login password كود تحقق رسائل تسجيل دخول رقم سري مصادقة" });
  if (ok("uitexts.view")) out.push({ id: "ui-texts", title: "نصوص الواجهة (أزرار ورسائل)", group: "نصوص وصور الموقع", href: "/ibusinessc/ui-texts", kind: "page", keywords: "ui text button label message نص زرار رسالة ترجمة عبارات" });
  if (ok("messages.view")) out.push({ id: "messages", title: "رسائل النماذج", group: "العملاء والرسائل", href: "/ibusinessc/messages", kind: "page", keywords: "messages contact newsletter رسائل اشتراك نشرة اتصل بنا" });
  if (ok("users.view")) out.push({ id: "users", title: "المستخدمون", group: "النظام", href: "/ibusinessc/users", kind: "page", keywords: "users accounts مستخدمين حسابات موظفين" });
  if (ok("users.create")) out.push({ id: "add-user", title: "مستخدم جديد", group: "النظام", href: "/ibusinessc/users/new", kind: "add", keywords: "add new user اضافة جديد مستخدم موظف" });
  if (ok("roles.view")) out.push({ id: "roles", title: "الأدوار والصلاحيات", group: "النظام", href: "/ibusinessc/roles", kind: "page", keywords: "roles permissions صلاحيات ادوار دور" });
  if (ok("trash.view")) out.push({ id: "trash", title: "سلة المحذوفات", group: "النظام", href: "/ibusinessc/trash", kind: "trash", keywords: "trash restore deleted محذوفات سلة استرجاع مسح" });
  if (ok("audit.view")) out.push({ id: "audit", title: "سجل المراجعة", group: "النظام", href: "/ibusinessc/audit", kind: "page", keywords: "audit log history سجل مراجعة تاريخ" });
  if (ok("errors.view")) out.push({ id: "errors", title: "سجل الأخطاء", group: "النظام", href: "/ibusinessc/errors", kind: "page", keywords: "errors problems log bugs اخطاء مشاكل سجل اعطال" });
  out.push({ id: "me", title: "حسابي", group: "النظام", href: "/ibusinessc/me", kind: "page", keywords: "account password profile حسابي كلمة السر تغيير" });
  return out;
}
