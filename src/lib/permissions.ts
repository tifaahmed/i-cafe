// ONE file defines every permission. A new section = one line in `systemResources` (entities add themselves).
// Format "<resource>.<verb>". The top admin (super-admin) holds everything. Real protection is on the server; hiding buttons is only courtesy.
import { entities, groupsDef } from "./entities";

export type Verb = "view" | "create" | "edit" | "hide" | "trash" | "restore" | "delete" | "export" | "disable" | "sync" | "start";
export type Resource = { key: string; label: string; verbs: Verb[]; group: "محتوى الموقع" | "نصوص الموقع" | "المتجر" | "العملاء والرسائل" | "النظام"; superOnly?: boolean };

const contentVerbs: Verb[] = ["view", "create", "edit", "hide", "trash", "restore", "delete", "export"];

export const systemResources: Resource[] = [
  { key: "texts", label: "نصوص وصور الموقع", verbs: ["view", "edit"], group: "نصوص الموقع" },
  { key: "ibusiness", label: "المنتجات والطلبات من ibusiness (عرض فقط)", verbs: ["view", "export", "sync"], group: "المتجر" },
  { key: "otp", label: "إعدادات الـ OTP (عرض)", verbs: ["view", "sync"], group: "النظام", superOnly: true },
  { key: "users", label: "المستخدمون", verbs: ["view", "create", "edit", "disable"], group: "النظام" },
  { key: "roles", label: "الأدوار والصلاحيات", verbs: ["view", "create", "edit", "delete"], group: "النظام" },
  { key: "audit", label: "سجل المراجعة", verbs: ["view", "export"], group: "النظام" },
  { key: "errors", label: "سجل الأخطاء", verbs: ["view", "edit", "delete"], group: "النظام" },
  { key: "messages", label: "رسائل النماذج (نشرة واتصل بنا)", verbs: ["view", "edit", "delete", "export"], group: "العملاء والرسائل" },
  { key: "uitexts", label: "نصوص الواجهة (أزرار ورسائل)", verbs: ["view", "edit"], group: "نصوص الموقع" },
  { key: "trash", label: "سلة المحذوفات (المجمّعة)", verbs: ["view"], group: "النظام" },
];

export const resources = (): Resource[] => [
  ...entities.map((e): Resource => ({ key: e.perm, label: e.plural, verbs: contentVerbs, group: "محتوى الموقع", superOnly: e.superOnly })),
  ...systemResources,
];
const superOnlyKeys = () => new Set(resources().filter((r) => r.superOnly).map((r) => r.key));
export const allPerms = (): string[] => resources().flatMap((r) => r.verbs.map((v) => `${r.key}.${v}`));
export const verbLabel: Record<Verb, string> = { view: "عرض", create: "إضافة", edit: "تعديل", hide: "إخفاء/إظهار", trash: "للسلة", restore: "استرجاع", delete: "حذف نهائي", export: "تصدير", disable: "إيقاف", sync: "تحديث", start: "بدء" };

/** Roles that exist from the start. `editor` edits and hides content but cannot delete for good, manage people or see audit/OTP. */
export const defaultRoles: { slug: string; name: string; system: boolean; perms: () => string[] }[] = [
  { slug: "super-admin", name: "أدمن أعلى", system: true, perms: () => ["*"] },
  { slug: "admin", name: "أدمن", system: true, perms: () => allPerms().filter((p) => !superOnlyKeys().has(p.split(".")[0])) },
  { slug: "editor", name: "محرر", system: true, perms: () => allPerms().filter((p) => /\.(view|create|edit|hide|trash|restore|export)$/.test(p) && !/^(users|roles|audit|errors|otp|trash|ibusiness|messages|scripts)\./.test(p) || p === "ibusiness.view" || p === "trash.view") },
];

export type Holder = { isSuper: boolean; perms: ReadonlySet<string> };
export const holds = (u: Holder, perm: string) => u.isSuper || u.perms.has(perm);
export const holdsAll = (u: Holder, perms: string[]) => perms.every((p) => holds(u, p));

/** Granting rule: nobody gives a permission they do not hold themselves. */
export function grantable(actor: Holder, wanted: string[]): { ok: boolean; refused: string[] } {
  const known = new Set(allPerms());
  const refused = wanted.filter((p) => !known.has(p) || !holds(actor, p));
  return { ok: refused.length === 0, refused };
}
export const groupLabelOf = (key: string) => groupsDef.find((g) => g.key === key)?.label ?? key;
