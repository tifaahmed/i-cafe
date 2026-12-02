import { currentUser } from "@/lib/auth";
import { holds } from "@/lib/permissions";
import { KINDS, searchDatabase, searchPages, summarize, type Kind } from "@/lib/search";

// Read-only, authenticated, rate limited, never cached. A failure answers with an error, never an empty "no results".
const hits = new Map<number, number[]>();

export async function GET(req: Request) {
  const user = await currentUser();
  if (!user) return Response.json({ error: "غير مسجّل" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const now = Date.now();
  const recent = (hits.get(user.id) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 60) return Response.json({ error: "طلبات كتير، استنى شوية." }, { status: 429, headers: { "Cache-Control": "no-store" } });
  hits.set(user.id, [...recent, now]);

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim().slice(0, 120);
  if ([...q].length < 2) return Response.json({ error: "اكتب حرفين على الأقل." }, { status: 400, headers: { "Cache-Control": "no-store" } });
  const where = url.searchParams.get("where") === "pages" ? "pages" : url.searchParams.get("where") === "db" ? "db" : "both";
  const kinds = (url.searchParams.get("kinds") ?? "").split(",").filter((k): k is Kind => (KINDS as string[]).includes(k));
  try {
    const db = where !== "pages" ? searchDatabase(q, kinds, (perm) => holds(user, perm)) : null;
    const origin = `http://127.0.0.1:${process.env.PORT || url.port || 3000}`;
    const pages = where !== "db" ? await searchPages(q, kinds, origin) : null;
    return Response.json({
      q, where, kinds,
      db: db && { tables: db.tables, summary: db.summary },
      pages: pages && { pages: pages.pages, scanned: pages.scanned, summary: summarize(pages.matches, [], pages.pages.length), error: pages.error },
      builtIn: !!pages && pages.pages.length > 0 && (!db || db.tables.length === 0),
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[search]", e);
    return Response.json({ error: "حصل خطأ أثناء البحث. جرّب تاني." }, { status: 500, headers: { "Cache-Control": "no-store" } });
  }
}
