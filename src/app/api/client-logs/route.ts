import { recordProblem } from "@/lib/errors";

// Browser errors (script error, rejected promise, console.error). No session needed, but: same site only, tiny, rate limited.
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return new Response(null, { status: 403 });
  const ip = (req.headers.get("x-forwarded-for") ?? "local").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= 20) return new Response(null, { status: 429 });
  hits.set(ip, [...recent, now]);
  const raw = await req.text();
  if (raw.length > 8_000) return new Response(null, { status: 413 });
  try {
    const b = JSON.parse(raw) as { message?: string; stack?: string; url?: string };
    if (typeof b.message !== "string" || !b.message) return new Response(null, { status: 422 });
    recordProblem("browser", b.message, typeof b.stack === "string" ? b.stack : undefined, typeof b.url === "string" ? new URL(b.url, origin).pathname : undefined);
    return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 400 });
  }
}
