import "server-only";

/** Server-to-server call to ibusiness_medical's partner API. The key never reaches the browser. */
export async function ib<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<{ ok: boolean; status: number; json: T & { message?: string; errors?: Record<string, string[]> } }> {
  const base = process.env.ICAFE_API_URL, key = process.env.ICAFE_API_KEY;
  if (!base || !key) return { ok: false, status: 503, json: { message: "الطلب غير متاح حاليًا." } as never };
  try {
    const res = await fetch(base + path, {
      method: init.method ?? "GET", cache: "no-store", signal: AbortSignal.timeout(15000),
      headers: { "X-Api-Key": key, Accept: "application/json", "Content-Type": "application/json", "Accept-Language": "ar" },
      body: init.body ? JSON.stringify(init.body) : undefined,
    });
    return { ok: res.ok, status: res.status, json: await res.json().catch(() => ({})) as never };
  } catch {
    return { ok: false, status: 503, json: { message: "تعذّر الاتصال بالمتجر. جرّب بعد شوية." } as never };
  }
}
