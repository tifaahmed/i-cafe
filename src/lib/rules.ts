// ONE set of validation rules, used by the server (crud.ts) and, later, by the browser forms — so both always agree.
import type { Field } from "./entities";

export const SAFE_URL = /^(\/|#|https?:\/\/|mailto:|tel:)/i;
export const SLUG = /^[a-z0-9][a-z0-9-]*$/;
export const EG_MOBILE = /^\+?20?1[0125]\d{8}$|^01[0125]\d{8}$/;
/** SEO limits (owner rule 2026-12-02): search title <= 58, description 70-160. */
export const SEO_LIMITS = { title: { max: 58 }, description: { min: 70, max: 160 } } as const;

export type RuleError = { field: string; message: string };

/** Validates one typed value; returns an Arabic message or null. Required marks match the red star in the form. */
export function checkField(f: Field, raw: string | number | null | undefined): string | null {
  const v = raw == null ? "" : String(raw).trim();
  if (f.required && !v && f.type !== "image") return `الحقل «${f.label}» مطلوب.`;
  if (!v) return null;
  if (f.maxLength && v.length > f.maxLength) return `«${f.label}» أطول من ${f.maxLength} حرف (الحالي ${v.length}).`;
  if (f.type === "url" && !SAFE_URL.test(v)) return `«${f.label}» لازم يبدأ بـ / أو https:// أو mailto: أو tel:`;
  if (f.type === "slug" && !SLUG.test(v)) return "الرابط (slug) حروف إنجليزية صغيرة وأرقام وشرطات فقط.";
  if (f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return `«${f.label}» بريد إلكتروني غير صالح.`;
  if (f.type === "phone" && !/^\+[1-9]\d{7,14}$/.test(v)) return `«${f.label}» لازم يكون رقم دولي بصيغة +20…`;
  if (f.type === "gps") { const n = Number(v); const lim = f.name === "lat" ? 90 : 180; if (!Number.isFinite(n) || Math.abs(n) > lim) return `«${f.label}» رقم بين -${lim} و${lim}.`; }
  if (f.seo === "description" && (v.length < SEO_LIMITS.description.min || v.length > SEO_LIMITS.description.max)) return `وصف البحث لازم يكون ${SEO_LIMITS.description.min}–${SEO_LIMITS.description.max} حرف (الحالي ${v.length}).`;
  if (f.seo === "title" && v.length > SEO_LIMITS.title.max) return `عنوان البحث لازم يكون ${SEO_LIMITS.title.max} حرف أو أقل (الحالي ${v.length}).`;
  return null;
}
