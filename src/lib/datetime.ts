// The ONE place dates and times are formatted or compared. Stored as UTC ISO strings; shown in Africa/Cairo, 12-hour, Arabic digits off (Latin digits keep columns aligned).
export const TZ = "Africa/Cairo";
const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("ar-EG-u-nu-latn", { timeZone: TZ, ...o });
const dateF = fmt({ year: "numeric", month: "2-digit", day: "2-digit" });
const timeF = fmt({ hour: "numeric", minute: "2-digit", hour12: true });
const dayParts = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });

const parse = (v: string | number | Date | null | undefined) => { if (v == null || v === "") return null; const d = new Date(v); return Number.isNaN(d.getTime()) ? null : d; };
export function fmtDate(v: string | number | Date | null | undefined): string { const d = parse(v); return d ? dateF.format(d) : "—"; }
export function fmtDateTime(v: string | number | Date | null | undefined): string { const d = parse(v); return d ? `${dateF.format(d)} ${timeF.format(d)}` : "—"; }
/** "2026-12-02" (the Cairo calendar day of an instant). */
export function cairoDay(v: string | number | Date): string { return dayParts.format(new Date(v)); }
/** The UTC instant at which a Cairo calendar day starts (handles +2 / +3 summer time). */
export function cairoDayStartUtc(day: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  for (const off of [2, 3]) {
    const t = new Date(`${day}T00:00:00.000Z`).getTime() - off * 3600_000;
    if (cairoDay(t) === day && cairoDay(t - 1) !== day) return new Date(t).toISOString();
  }
  return null;
}
export const nextDay = (day: string) => new Date(new Date(`${day}T00:00:00Z`).getTime() + 86400_000).toISOString().slice(0, 10);
