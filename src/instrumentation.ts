// Daily pull of products/offers from ibusiness_medical. The server checks every 30 minutes and pulls
// when the last good pull is older than 24 hours (also once at startup if there is none).
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { syncExternal, lastSync } = await import("./lib/sync");
  const tick = async () => {
    try {
      const last = lastSync();
      const age = last ? Date.now() - new Date(last.started_at).getTime() : Infinity;
      if (age > 24 * 3600 * 1000) await syncExternal("all", last ? "daily" : "startup");
    } catch (e) {
      console.error("[icafe] scheduled sync failed", e);
    }
  };
  setTimeout(tick, 5000);
  const t = setInterval(tick, 30 * 60 * 1000);
  t.unref?.();
}
