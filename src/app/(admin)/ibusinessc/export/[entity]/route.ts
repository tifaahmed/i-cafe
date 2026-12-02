import ExcelJS from "exceljs";
import { currentUser } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { entity } from "@/lib/entities";
import { listPage } from "@/lib/crud";
import { parseState, toListQuery } from "@/lib/table-query";
import { fmtDateTime } from "@/lib/datetime";
import { audit } from "@/lib/db";

// Exports exactly what the list shows (same filters), never secret columns. Needs `<perm>.export`; audited.
export async function GET(req: Request, { params }: { params: Promise<{ entity: string }> }) {
  const { entity: key } = await params;
  const e = entity(key);
  const user = await currentUser();
  if (!e || !user || !holds(user, `${e.perm}.export`)) return new Response("غير مسموح", { status: 403 });
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const st = parseState(e, sp);
  const first = listPage(e, { ...toListQuery(st), page: 1, perPage: 200 });
  const rows = [...first.rows];
  for (let p = 2; p <= Math.min(first.pages, 50); p++) rows.push(...listPage(e, { ...toListQuery(st), page: p, perPage: 200 }).rows);
  const cols = e.fields.filter((f) => !f.secret && f.type !== "image");
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(e.plural.slice(0, 31), { views: [{ rightToLeft: true }] });
  const safe = (v: unknown) => { const t = String(v ?? ""); return /^[=+\-@\t\r]/.test(t) ? "'" + t : t; }; // no formula injection
  ws.addRow([...cols.map((c) => c.label), "الحالة", "تاريخ الإضافة"]).font = { bold: true };
  for (const r of rows) ws.addRow([...cols.map((c) => safe(r[c.name])), r.published ? "ظاهر" : "مخفي", fmtDateTime(r.created_at as string)]);
  ws.columns.forEach((c) => { c.width = 24; });
  audit(user.id, "export", e.table, undefined, { rows: rows.length });
  const buf = await wb.xlsx.writeBuffer();
  return new Response(buf as ArrayBuffer, { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${e.key}.xlsx"`, "Cache-Control": "no-store" } });
}
