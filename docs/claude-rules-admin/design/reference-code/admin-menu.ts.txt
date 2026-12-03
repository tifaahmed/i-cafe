// The ONE list the sidebar and the first-page cards are built from (design rule: sidebar and cards never differ).
import { entities, groupsDef } from "./entities";
import { holds, type Holder } from "./permissions";

export type MenuItem = { href: string; title: string; icon: string; color: string; badge?: number };
export type MenuGroup = { id: string; title: string; icon: string; color: string; items: MenuItem[] };

export const homeItem: MenuItem = { href: "/ibusinessc", title: "لوحة التحكم", icon: "home", color: "#38bdf8" };

export function menu(user: Holder, badges: { messages?: number; trash?: number; errors?: number } = {}): MenuGroup[] {
  const item = (perm: string, href: string, title: string, icon: string, color: string, badge?: number) => (holds(user, perm) ? [{ href: `/ibusinessc${href}`, title, icon, color, badge }] : []);
  const groups: MenuGroup[] = [
    { id: "content", title: "محتوى الموقع", icon: "layers", color: "#34d399", items: [
      ...entities.filter((e) => e.group !== "الإعدادات").flatMap((e) => item(`${e.perm}.view`, `/e/${e.key}`, e.plural, e.icon, e.color)),
      ...item("trash.view", "/trash", "سلة المحذوفات", "trash", "#fda4af", badges.trash),
    ] },
    { id: "texts", title: "نصوص وصور الموقع", icon: "type", color: "#e879f9", items: [
      ...groupsDef.flatMap((g) => item("texts.edit", `/settings/${g.key}`, g.label, "heading", "#f0abfc")),
      ...item("uitexts.view", "/ui-texts", "نصوص الواجهة", "type", "#5eead4"),
    ] },
    { id: "settings", title: "التواصل والأكواد", icon: "code", color: "#fbbf24", items: [
      ...entities.filter((e) => e.group === "الإعدادات").flatMap((e) => item(`${e.perm}.view`, `/e/${e.key}`, e.plural, e.icon, e.color)),
      ...item("messages.view", "/messages", "رسائل النماذج", "mail", "#fcd34d", badges.messages),
    ] },
    { id: "store", title: "المتجر (من ibusiness)", icon: "bag", color: "#fb923c", items: [
      ...item("ibusiness.view", "/ib/products", "المنتجات", "package", "#fdba74"),
      ...item("ibusiness.view", "/ib/categories", "أقسام المنتجات", "tags", "#bef264"),
      ...item("ibusiness.view", "/ib/offers", "العروض", "percent", "#f9a8d4"),
      ...item("ibusiness.view", "/ib/orders", "الطلبات", "receipt", "#67e8f9"),
      ...item("ibusiness.view", "/store", "المزامنة", "sync", "#7dd3fc"),
      ...item("otp.view", "/otp", "إعدادات الـ OTP", "key", "#fde047"),
    ] },
    { id: "system", title: "المستخدمين والنظام", icon: "shield", color: "#38bdf8", items: [
      ...item("users.view", "/users", "المستخدمون", "users", "#bef264"),
      ...item("roles.view", "/roles", "الأدوار والصلاحيات", "shield", "#fcd34d"),
      ...item("audit.view", "/audit", "سجل المراجعة", "history", "#f9a8d4"),
      ...item("errors.view", "/errors", "سجل الأخطاء", "bug", "#fca5a5", badges.errors),
      { href: "/ibusinessc/me", title: "حسابي", icon: "user", color: "#fdba74" },
    ] },
  ];
  return groups.filter((g) => g.items.length);
}
