import crypto from "node:crypto";
import { db, now } from "./db";

export type Channel = { id: number; kind: string; label: string; value: string; lat: string | null; lng: string | null };
export const getChannels = () => db().prepare("SELECT id, kind, label, value, lat, lng FROM contact_channels WHERE published = 1 AND deleted_at IS NULL ORDER BY sort, id").all() as Channel[];
export const getScripts = (placement: "head" | "body_end") => db().prepare("SELECT id, code FROM custom_scripts WHERE published = 1 AND deleted_at IS NULL AND placement = ? ORDER BY sort, id").all(placement) as { id: number; code: string }[];

/** href for a channel (only safe schemes are ever produced). */
export function channelHref(c: Channel): string | null {
  const v = c.value.trim();
  switch (c.kind) {
    case "phone": return `tel:${v.replace(/[^\d+]/g, "")}`;
    case "whatsapp": return `https://wa.me/${v.replace(/\D/g, "")}`;
    case "email": return `mailto:${v}`;
    case "location": return c.lat && c.lng ? `https://www.openstreetmap.org/?mlat=${c.lat}&mlon=${c.lng}#map=16/${c.lat}/${c.lng}` : null;
    default: return /^https?:\/\//i.test(v) ? v : null;
  }
}
export function mapSrc(c: Channel): string | null {
  const lat = Number(c.lat), lng = Number(c.lng);
  if (c.lat == null || c.lng == null || c.lat === "" || c.lng === "" || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  const d = 0.006;
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d},${lng + d},${lat + d}&layer=mapnik&marker=${lat},${lng}`;
}

// ---- public forms (newsletter / contact): honeypot, size limits, per-address rate limit ----
const hits = new Map<string, number[]>();
export function saveMessage(kind: "newsletter" | "contact", f: { name?: string; email?: string; phone?: string; message?: string }, ip: string): { ok: boolean; error?: string } {
  const t = Date.now();
  const recent = (hits.get(ip) ?? []).filter((x) => t - x < 3600_000);
  if (recent.length >= 8) return { ok: false, error: "محاولات كتير. جرّب بعد شوية." };
  hits.set(ip, [...recent, t]);
  const email = (f.email ?? "").trim().slice(0, 200), name = (f.name ?? "").trim().slice(0, 120), phone = (f.phone ?? "").trim().slice(0, 30), message = (f.message ?? "").trim().slice(0, 3000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "اكتب بريد إلكتروني صحيح." };
  if (kind === "contact" && message.length < 5) return { ok: false, error: "اكتب رسالتك (5 حروف على الأقل)." };
  if (kind === "newsletter" && db().prepare("SELECT 1 FROM form_messages WHERE kind='newsletter' AND email = ? AND deleted_at IS NULL").get(email)) return { ok: true };
  db().prepare("INSERT INTO form_messages (kind, name, email, phone, message, ip_hash, created_at) VALUES (?,?,?,?,?,?,?)")
    .run(kind, name || null, email, phone || null, message || null, crypto.createHash("sha256").update(ip + (process.env.ICAFE_COOKIE_SECRET ?? "")).digest("hex").slice(0, 24), now());
  return { ok: true };
}
