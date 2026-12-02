import { entities, groupsDef } from "./entities";

export type Place = { id: string; title: string; group: string; href: string; kind: "page" | "add" | "trash"; keywords: string };

/** One list drives the sidebar AND the "where do you want to work?" search, so a new page appears in both. */
export function places(): Place[] {
  const out: Place[] = [{ id: "home", title: "الرئيسية", group: "عام", href: "/ibusinessc", kind: "page", keywords: "dashboard لوحة التحكم home بحث" }];
  for (const e of entities) {
    out.push({ id: `e-${e.key}`, title: e.plural, group: "محتوى الموقع", href: `/ibusinessc/e/${e.key}`, kind: "page", keywords: `${e.label} ${e.plural} ${e.key} list قائمة` });
    out.push({ id: `add-${e.key}`, title: `إضافة ${e.label}`, group: "محتوى الموقع", href: `/ibusinessc/e/${e.key}/new`, kind: "add", keywords: `${e.label} add new create اضافة جديد انشاء` });
  }
  for (const g of groupsDef) out.push({ id: `g-${g.key}`, title: g.label, group: "نصوص وصور الموقع", href: `/ibusinessc/settings/${g.key}`, kind: "page", keywords: `${g.key} نصوص صور عنوان edit text` });
  out.push({ id: "store", title: "المنتجات والعروض والمزامنة", group: "المتجر", href: "/ibusinessc/store", kind: "page", keywords: "products offers sync منتجات عروض طلبات مزامنة تحديث ibusiness" });
  out.push({ id: "otp", title: "إعدادات الـ OTP (من ibusiness)", group: "المتجر", href: "/ibusinessc/otp", kind: "page", keywords: "otp sms code login password كود تحقق رسائل تسجيل دخول رقم سري مصادقة" });
  out.push({ id: "trash", title: "سلة المحذوفات", group: "النظام", href: "/ibusinessc/trash", kind: "trash", keywords: "trash restore deleted محذوفات سلة استرجاع مسح" });
  out.push({ id: "audit", title: "سجل المراجعة", group: "النظام", href: "/ibusinessc/audit", kind: "page", keywords: "audit log history سجل مراجعة تاريخ" });
  return out;
}
