import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { revalidatePath } from "next/cache";
import { db, getSetting, now, setSetting } from "./db";

/**
 * Pulls what ibusiness_medical exposes for this site (only items ticked "Show on the iCafe site"),
 * stores a COPY in SQLite and downloads its images, so pages never call the outside world.
 * Runs: once a day, from the dashboard button, from the signed webhook, and after a dashboard edit.
 * Nothing is hard-deleted: an item that disappears upstream gets `removed_at` and is hidden.
 */
export type SyncKind = "products" | "offers" | "categories" | "orders" | "otp" | "all";
export type SyncSource = "daily" | "button" | "webhook" | "startup" | "edit";
export type SyncResult = { kind: string; ok: boolean; count: number; changed: number; error?: string };

const mediaDir = () => path.resolve(/*turbopackIgnore: true*/ path.dirname(process.env.ICAFE_DB_PATH || "./data/icafe.db"), "media", "ext");

async function api(pathname: string) {
  const base = process.env.ICAFE_API_URL;
  const key = process.env.ICAFE_API_KEY;
  if (!base || !key) throw new Error("ICAFE_API_URL / ICAFE_API_KEY are not set");
  const res = await fetch(`${base}${pathname}`, { headers: { "X-Api-Key": key, Accept: "application/json" }, cache: "no-store", signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`${pathname} → HTTP ${res.status}`);
  return res.json();
}

async function download(url: string | null | undefined): Promise<string | null> {
  if (!url || !/^https?:\/\//.test(url)) return null;
  const ext = (new URL(url).pathname.match(/\.(png|jpe?g|webp|avif|gif|svg)$/i)?.[1] || "jpg").toLowerCase();
  const name = crypto.createHash("sha1").update(url).digest("hex").slice(0, 20) + "." + ext;
  const file = path.join(/*turbopackIgnore: true*/ mediaDir(), name);
  if (fs.existsSync(file)) return name;
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!res.ok) return null;
    fs.mkdirSync(mediaDir(), { recursive: true });
    fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
    return name;
  } catch {
    return null;
  }
}

type Remote = { id: number; slug: string; updated_at?: string; image?: string; thumbnail?: string; gallery?: string[] };

type Table = "ext_products" | "ext_offers" | "ext_categories";
async function syncTable(table: Table, endpoint: string): Promise<SyncResult> {
  const kind = table === "ext_products" ? "products" : table === "ext_offers" ? "offers" : "categories";
  const json = await api(endpoint);
  const items: Remote[] = json.data ?? [];
  const d = db();
  const seen = new Set<number>();
  let changed = 0;
  const imgs = new Map<number, { image: string | null; gallery: string[] }>();
  for (const it of items) {
    const image = table === "ext_categories" ? null : await download(it.image || it.thumbnail);
    const gallery = table === "ext_products" ? (await Promise.all((it.gallery ?? []).slice(0, 6).map(download))).filter((x): x is string => !!x) : [];
    imgs.set(it.id, { image, gallery });
  }
  d.transaction(() => {
    for (const it of items) {
      seen.add(it.id);
      const prev = d.prepare(`SELECT remote_updated_at, removed_at FROM ${table} WHERE id = ?`).get(it.id) as { remote_updated_at: string | null; removed_at: string | null } | undefined;
      if (!prev || prev.remote_updated_at !== (it.updated_at ?? null) || prev.removed_at) changed++;
      const im = imgs.get(it.id)!;
      if (table === "ext_products") {
        d.prepare(
          `INSERT INTO ext_products (id, slug, data, image_local, gallery_local, remote_updated_at, fetched_at, removed_at) VALUES (?,?,?,?,?,?,?,NULL)
           ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, data=excluded.data, image_local=excluded.image_local, gallery_local=excluded.gallery_local, remote_updated_at=excluded.remote_updated_at, fetched_at=excluded.fetched_at, removed_at=NULL`,
        ).run(it.id, it.slug, JSON.stringify(it), im.image, JSON.stringify(im.gallery), it.updated_at ?? null, now());
      } else if (table === "ext_categories") {
        d.prepare(
          `INSERT INTO ext_categories (id, slug, data, image_local, remote_updated_at, fetched_at, removed_at) VALUES (?,?,?,NULL,?,?,NULL)
           ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, data=excluded.data, remote_updated_at=excluded.remote_updated_at, fetched_at=excluded.fetched_at, removed_at=NULL`,
        ).run(it.id, it.slug, JSON.stringify(it), it.updated_at ?? null, now());
      } else {
        d.prepare(
          `INSERT INTO ext_offers (id, slug, data, image_local, remote_updated_at, fetched_at, removed_at) VALUES (?,?,?,?,?,?,NULL)
           ON CONFLICT(id) DO UPDATE SET slug=excluded.slug, data=excluded.data, image_local=excluded.image_local, remote_updated_at=excluded.remote_updated_at, fetched_at=excluded.fetched_at, removed_at=NULL`,
        ).run(it.id, it.slug, JSON.stringify(it), im.image, it.updated_at ?? null, now());
      }
    }
    const live = d.prepare(`SELECT id FROM ${table} WHERE removed_at IS NULL`).all() as { id: number }[];
    for (const r of live) {
      if (!seen.has(r.id)) {
        d.prepare(`UPDATE ${table} SET removed_at = ? WHERE id = ?`).run(now(), r.id);
        changed++;
      }
    }
  })();
  return { kind, ok: true, count: items.length, changed };
}

/** The phone-login (OTP) policy of ibusiness, kept here as a read-only copy for the dashboard (never any code). */
export type OtpPolicy = {
  sms_enabled_setting: boolean; sms_gateway_configured: boolean; delivers_by_sms: boolean;
  fixed_code_set: boolean; fixed_code_length: number | null; code_length: number; ttl_minutes: number; message_template: string;
  master: { enabled: boolean; active: boolean; length: number | null; expires_at: string | null }; members_with_fixed_code: number;
};
async function syncOtp(): Promise<SyncResult> {
  const json = await api("/icafe/otp");
  const data = json.data as OtpPolicy | undefined;
  if (!data) throw new Error("empty OTP answer");
  const before = getSetting<(OtpPolicy & { fetched_at: string }) | null>("ext.otp", null);
  const same = !!before && JSON.stringify({ ...before, fetched_at: "" }) === JSON.stringify({ ...data, fetched_at: "" });
  setSetting("ext.otp", { ...data, fetched_at: now() });
  const changed = same ? 0 : 1;
  return { kind: "otp", ok: true, count: 1, changed };
}
export function getOtpPolicy(): (OtpPolicy & { fetched_at: string }) | null {
  return getSetting<(OtpPolicy & { fetched_at: string }) | null>("ext.otp", null);
}

async function syncOrders(): Promise<SyncResult> {
  const json = await api("/icafe/orders");
  const items: { id: number; order_code: string; updated_at?: string }[] = json.data ?? [];
  const d = db();
  let changed = 0;
  d.transaction(() => {
    for (const it of items) {
      const prev = d.prepare("SELECT remote_updated_at FROM ext_orders WHERE id = ?").get(it.id) as { remote_updated_at: string | null } | undefined;
      if (!prev || prev.remote_updated_at !== (it.updated_at ?? null)) changed++;
      d.prepare(`INSERT INTO ext_orders (id, order_code, data, remote_updated_at, fetched_at, removed_at) VALUES (?,?,?,?,?,NULL)
        ON CONFLICT(id) DO UPDATE SET order_code=excluded.order_code, data=excluded.data, remote_updated_at=excluded.remote_updated_at, fetched_at=excluded.fetched_at, removed_at=NULL`).run(it.id, it.order_code, JSON.stringify(it), it.updated_at ?? null, now());
    }
  })();
  return { kind: "orders", ok: true, count: items.length, changed };
}

let running: Promise<SyncResult[]> | null = null;

export function syncExternal(kind: SyncKind, source: SyncSource): Promise<SyncResult[]> {
  if (running) return running; // never two pulls at once
  running = (async () => {
    const results: SyncResult[] = [];
    const jobs: [SyncResult["kind"], Table, string][] = [];
    if (kind === "products" || kind === "all") jobs.push(["products", "ext_products", "/icafe/products"]);
    if (kind === "offers" || kind === "all") jobs.push(["offers", "ext_offers", "/icafe/offers"]);
    if (kind === "categories" || kind === "all") jobs.unshift(["categories", "ext_categories", "/icafe/categories"]);
    if (kind === "orders" || kind === "all") {
      const t0 = Date.now(), started = now();
      let r: SyncResult;
      try { r = await syncOrders(); } catch (e) { r = { kind: "orders", ok: false, count: 0, changed: 0, error: e instanceof Error ? e.message : String(e) }; }
      db().prepare("INSERT INTO ext_sync_log (kind, source, ok, count, changed, error, started_at, duration_ms) VALUES (?,?,?,?,?,?,?,?)").run(r.kind, source, r.ok ? 1 : 0, r.count, r.changed, r.error ?? null, started, Date.now() - t0);
      results.push(r);
    }
    if (kind === "otp" || kind === "all") {
      const t0 = Date.now(), started = now();
      let r: SyncResult;
      try { r = await syncOtp(); } catch (e) { r = { kind: "otp", ok: false, count: 0, changed: 0, error: e instanceof Error ? e.message : String(e) }; }
      db().prepare("INSERT INTO ext_sync_log (kind, source, ok, count, changed, error, started_at, duration_ms) VALUES (?,?,?,?,?,?,?,?)").run(r.kind, source, r.ok ? 1 : 0, r.count, r.changed, r.error ?? null, started, Date.now() - t0);
      results.push(r);
    }
    for (const [k, table, ep] of jobs) {
      const t0 = Date.now();
      const started = now();
      let r: SyncResult;
      try {
        r = await syncTable(table, ep);
      } catch (e) {
        r = { kind: k, ok: false, count: 0, changed: 0, error: e instanceof Error ? e.message : String(e) };
      }
      db()
        .prepare("INSERT INTO ext_sync_log (kind, source, ok, count, changed, error, started_at, duration_ms) VALUES (?,?,?,?,?,?,?,?)")
        .run(r.kind, source, r.ok ? 1 : 0, r.count, r.changed, r.error ?? null, started, Date.now() - t0);
      results.push(r);
    }
    if (results.some((r) => r.ok && r.changed > 0 && r.kind !== "orders" && r.kind !== "otp")) {
      try { revalidatePath("/", "layout"); } catch { /* outside a request (scheduler): the next start/visit regenerates */ }
    }
    return results;
  })().finally(() => { running = null; });
  return running;
}

export function lastSync(kind?: string) {
  const q = kind
    ? db().prepare("SELECT * FROM ext_sync_log WHERE ok = 1 AND kind = ? ORDER BY id DESC LIMIT 1").get(kind)
    : db().prepare("SELECT * FROM ext_sync_log WHERE ok = 1 ORDER BY id DESC LIMIT 1").get();
  return q as { started_at: string } | undefined;
}
