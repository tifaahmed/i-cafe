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

/** Every server error (render, route handler, server action) is recorded once, with a count. */
export async function onRequestError(err: unknown, request: { path: string; method: string }, context: { routeType: string }) {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { recordProblem } = await import("./lib/errors");
  const e = err instanceof Error ? err : new Error(String(err));
  recordProblem(context.routeType === "action" ? "action" : "server", `${request.method} ${request.path}: ${e.message}`, e.stack, request.path);
}
