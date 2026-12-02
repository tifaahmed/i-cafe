import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, now } from "./db";
import { hashPassword, verifyPassword } from "./auth-hash";
import { holds, type Holder } from "./permissions";
import { ensureRoles, loadHolder } from "./users";

export { hashPassword, verifyPassword };

export type AdminUser = { id: number; username: string; email: string; name: string; isSuper: boolean; perms: ReadonlySet<string>; roles: string[] };
const COOKIE = "ic_admin";
const DAYS = 7;

const secret = () => {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET is not set");
  return s;
};
const sign = (v: string) => crypto.createHmac("sha256", secret()).update(v).digest("base64url");

/** First admin: created once from ADMIN_EMAIL/ADMIN_PASSWORD, only while the users table is empty. */
export function bootstrapAdmin() {
  ensureRoles();
  const n = (db().prepare("SELECT COUNT(*) c FROM admin_users").get() as { c: number }).c;
  const email = process.env.ADMIN_EMAIL;
  const pw = process.env.ADMIN_PASSWORD;
  if (n === 0 && email && pw) {
    const username = email.toLowerCase().split("@")[0];
    db().prepare("INSERT INTO admin_users (email, name, password_hash, role, created_at, username) VALUES (?,?,?,?,?,?)").run(email.toLowerCase(), "Admin", hashPassword(pw), "super", now(), username);
    ensureRoles(true);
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
  const u = db().prepare("SELECT id, username, email, name FROM admin_users WHERE id = ? AND disabled_at IS NULL").get(Number(id)) as { id: number; username: string; email: string; name: string } | undefined;
  if (!u) return null;
  ensureRoles();
  return { ...u, ...loadHolder(u.id) };
}

export async function requireUser(): Promise<AdminUser> {
  const u = await currentUser();
  if (!u) redirect("/ibusinessc/login");
  return u;
}
export async function requireSuper(): Promise<AdminUser> {
  const u = await requireUser();
  if (!u.isSuper) redirect("/ibusinessc");
  return u;
}
/** The server-side gate for every action and page: signed in AND holding the permission. */
export async function requirePerm(perm: string): Promise<AdminUser> {
  const u = await requireUser();
  if (!holds(u, perm)) redirect("/ibusinessc?denied=" + encodeURIComponent(perm));
  return u;
}
export const can = (u: Holder, perm: string) => holds(u, perm);
