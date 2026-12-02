import crypto from "node:crypto";
import { syncExternal, type SyncKind } from "@/lib/sync";


// ibusiness_medical → us: "products/offers/orders changed". HMAC-SHA256 of the raw body in X-Icafe-Signature.
export async function POST(req: Request) {
  const secret = process.env.ICAFE_WEBHOOK_SECRET;
  if (!secret) return Response.json({ message: "webhook not configured" }, { status: 503 });
  const body = await req.text();
  const given = (req.headers.get("x-icafe-signature") || "").replace(/^sha256=/, "");
  const expected = crypto.createHmac("sha256", secret).update(body).digest("hex");
  const a = Buffer.from(given, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return Response.json({ message: "bad signature" }, { status: 401 });
  let type = "all";
  try { type = JSON.parse(body).type ?? "all"; } catch { /* keep all */ }
  const kind: SyncKind | null = type === "products" || type === "offers" || type === "categories" ? type : type === "orders" ? null : "all";
  if (!kind) return Response.json({ ok: true, ignored: "orders are read live" }, { status: 202 });
  const results = await syncExternal(kind, "webhook");
  return Response.json({ ok: results.every((r) => r.ok), results }, { status: 202 });
}
