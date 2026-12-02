import { syncExternal } from "@/lib/sync";


// For a system cron: curl -H "Authorization: Bearer $CRON_SECRET" https://site/api/cron/sync
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ message: "unauthorized" }, { status: 401 });
  return Response.json({ results: await syncExternal("all", "daily") });
}
