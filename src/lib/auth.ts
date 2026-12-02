import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, now } from "./db";

export type AdminUser = { id: number; email: string; name: string; role: "super" | "editor" };
const COOKIE = "ic_admin";
const DAYS = 7;

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET is not set");
  return s;
};
const sign = (v: string) => crypto.createHmac("sha256", secret()).update(v).digest("base64url");

export function hashPassword(pw: string) {
  const salt = crypto.randomBytes(16);
  const h = crypto.scryptSync(pw, salt, 64);
  return `scrypt$${salt.toString("hex")}$${h.toString("hex")}`;
}
export function verifyPassword(pw: string, stored: string) {
  const [alg, salt, hash] = stored.split("$");
  if (alg !== "scrypt" || !salt || !hash) return false;
  const h = crypto.scryptSync(pw, Buffer.from(salt, "hex"), 64);
  const b = Buffer.from(hash, "hex");
  return h.length === b.length && crypto.timingSafeEqual(h, b);
}

/** First admin: created once from ADMIN_EMAIL/ADMIN_PASSWORD, only while the users table is empty. */
export function bootstrapAdmin() {
  const n = (db().prepare("SELECT COUNT(*) c FROM admin_users").get() as { c: number }).c;
  const email = process.env.ADMIN_EMAIL;
  const pw = process.env.ADMIN_PASSWORD;
  if (n === 0 && email && pw) {
    db().prepare("INSERT INTO admin_users (email, name, password_hash, role, created_at) VALUES (?,?,?,?,?)").run(email.toLowerCase(), "Admin", hashPassword(pw), "super", now());
  }
}

// Brute-force brake: 8 failures per email+minute window, in memory.
const fails = new Map<string, { n: number; t: number }>();
export function tooManyAttempts(key: string) {
  const f = fails.get(key);
  return !!f && Date.now() - f.t < 60_000 && f.n >= 8;
}
export function noteFailure(key: string) {
  const f = fails.get(key);
  fails.set(key, !f || Date.now() - f.t >= 60_000 ? { n: 1, t: Date.now() } : { n: f.n + 1, t: f.t });
}

export async function startSession(userId: number) {
  const exp = Date.now() + DAYS * 86400_000;
  const payload = `${userId}.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/ibusinessc", maxAge: DAYS * 86400 });
}
export async function endSession() {
  (await cookies()).delete({ name: COOKIE, path: "/ibusinessc" });
}

export async function currentUser(): Promise<AdminUser | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [id, exp, sig] = raw.split(".");
  if (!id || !exp || !sig) return null;
  const expected = sign(`${id}.${exp}`);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b) || Date.now() > Number(exp)) return null;
  const u = db().prepare("SELECT id, email, name, role FROM admin_users WHERE id = ? AND disabled_at IS NULL").get(Number(id)) as AdminUser | undefined;
  return u ?? null;
}

export async function requireUser(): Promise<AdminUser> {
  const u = await currentUser();
  if (!u) redirect("/ibusinessc/login");
  return u;
}
export async function requireSuper(): Promise<AdminUser> {
  const u = await requireUser();
  if (u.role !== "super") redirect("/ibusinessc");
  return u;
}
