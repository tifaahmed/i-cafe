import { audit, db, now } from "./db";
import { hashPassword, verifyPassword } from "./auth-hash";
import { allPerms, defaultRoles, grantable, holds, type Holder } from "./permissions";

export type Role = { id: number; slug: string; name: string; is_system: number; perms: string[] };
export type UserRow = { id: number; username: string; email: string; name: string; disabled_at: string | null; last_login_at: string | null; created_at: string; roles: Role[] };
export const NO_EMAIL = "@no-email.local";
export const displayEmail = (e: string) => (e.endsWith(NO_EMAIL) ? "" : e);

/** Creates the three starting roles (and moves old `role` values onto them) — only fills what is missing, never overwrites. */
let ensured = false;
export function ensureRoles(force = false) {
  if (ensured && !force) return;
  ensured = true;
  const d = db();
  const t = now();
  const have = (d.prepare("SELECT COUNT(*) c FROM roles").get() as { c: number }).c;
  if (have === 0) {
    d.transaction(() => {
      for (const r of defaultRoles) {
        const id = Number(d.prepare("INSERT INTO roles (slug, name, is_system, created_at, updated_at) VALUES (?,?,?,?,?)").run(r.slug, r.name, r.system ? 1 : 0, t, t).lastInsertRowid);
        for (const p of r.perms()) d.prepare("INSERT OR IGNORE INTO role_permissions (role_id, perm) VALUES (?,?)").run(id, p);
      }
      const bySlug = (s: string) => (d.prepare("SELECT id FROM roles WHERE slug = ?").get(s) as { id: number }).id;
      for (const u of d.prepare("SELECT id, role FROM admin_users").all() as { id: number; role: string }[])
        d.prepare("INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?,?)").run(u.id, bySlug(u.role === "super" ? "super-admin" : "editor"));
    })();
  }
  {
    // any account without a role (e.g. the first admin created after roles existed) gets the one its legacy `role` says
    const bySlug = (x: string) => (d.prepare("SELECT id FROM roles WHERE slug = ?").get(x) as { id: number }).id;
    for (const u of d.prepare("SELECT id, role FROM admin_users WHERE id NOT IN (SELECT user_id FROM user_roles)").all() as { id: number; role: string }[])
      d.prepare("INSERT OR IGNORE INTO user_roles (user_id, role_id) VALUES (?,?)").run(u.id, bySlug(u.role === "super" ? "super-admin" : "editor"));
  }
  if (have > 0) {
    // a permission added later (new table) reaches the built-in roles by addition only
    for (const r of defaultRoles) {
      const row = d.prepare("SELECT id FROM roles WHERE slug = ?").get(r.slug) as { id: number } | undefined;
      if (!row || r.perms()[0] === "*") continue;
      const known = new Set((d.prepare("SELECT perm FROM role_permissions WHERE role_id = ?").all(row.id) as { perm: string }[]).map((x) => x.perm));
      const all = new Set(allPerms());
      // only add a permission if NO role has ever seen it (i.e. it is new to the registry), so removals made by an admin stick
      for (const p of r.perms()) if (!known.has(p) && !d.prepare("SELECT 1 FROM role_permissions WHERE perm = ? LIMIT 1").get(p) && all.has(p)) d.prepare("INSERT OR IGNORE INTO role_permissions (role_id, perm) VALUES (?,?)").run(row.id, p);
    }
  }
}

export function loadHolder(userId: number): Holder & { roles: string[] } {
  const roles = db().prepare("SELECT r.id, r.slug FROM roles r JOIN user_roles ur ON ur.role_id = r.id WHERE ur.user_id = ?").all(userId) as { id: number; slug: string }[];
  const isSuper = roles.some((r) => r.slug === "super-admin");
  const perms = new Set<string>();
  for (const r of roles) for (const x of db().prepare("SELECT perm FROM role_permissions WHERE role_id = ?").all(r.id) as { perm: string }[]) perms.add(x.perm);
  return { isSuper, perms, roles: roles.map((r) => r.slug) };
}

export function listRoles(): Role[] {
  return (db().prepare("SELECT * FROM roles ORDER BY is_system DESC, id").all() as Omit<Role, "perms">[]).map((r) => ({
    ...r, perms: (db().prepare("SELECT perm FROM role_permissions WHERE role_id = ? ORDER BY perm").all(r.id) as { perm: string }[]).map((x) => x.perm),
  }));
}
export function listUsers(): UserRow[] {
  const roles = listRoles();
  return (db().prepare("SELECT id, username, email, name, disabled_at, last_login_at, created_at FROM admin_users ORDER BY id").all() as Omit<UserRow, "roles">[]).map((u) => ({
    ...u, roles: roles.filter((r) => (db().prepare("SELECT 1 FROM user_roles WHERE user_id = ? AND role_id = ?").get(u.id, r.id))),
  }));
}
export const isSuperUser = (userId: number) => loadHolder(userId).isSuper;

type Res = { ok: boolean; error?: string; id?: number };

export function saveRole(actor: Holder & { id: number }, id: number | null, name: string, perms: string[]): Res {
  name = name.trim();
  if (!name) return { ok: false, error: "اسم الدور مطلوب." };
  const g = grantable(actor, perms);
  if (!g.ok) return { ok: false, error: `ما تقدرش تمنح صلاحية مش معاك: ${g.refused.slice(0, 3).join("، ")}` };
  const t = now();
  const d = db();
  if (id) {
    const r = d.prepare("SELECT slug, is_system FROM roles WHERE id = ?").get(id) as { slug: string; is_system: number } | undefined;
    if (!r) return { ok: false, error: "الدور غير موجود." };
    if (r.slug === "super-admin") return { ok: false, error: "دور الأدمن الأعلى ما بيتعدّلش." };
    // a role you hold yourself is not edited by you (it could widen your own access)
    if (loadHolder(actor.id).roles.includes(r.slug) && !actor.isSuper) return { ok: false, error: "ما تعدّلش دور انت واخده." };
    const before = (d.prepare("SELECT perm FROM role_permissions WHERE role_id = ? ORDER BY perm").all(id) as { perm: string }[]).map((x) => x.perm);
    d.transaction(() => {
      d.prepare("UPDATE roles SET name = ?, updated_at = ? WHERE id = ?").run(name, t, id);
      // only the permissions the actor can see/grant are replaced; ones above the actor's own level are kept as they are
      const keep = before.filter((p) => !holds(actor, p));
      d.prepare("DELETE FROM role_permissions WHERE role_id = ?").run(id); // @destructive-approved: permissions are replaced as a set inside one transaction (audited)
      for (const p of new Set([...perms, ...keep])) d.prepare("INSERT INTO role_permissions (role_id, perm) VALUES (?,?)").run(id, p);
    })();
    audit(actor.id, "update", "roles", id, { name, added: perms.filter((p) => !before.includes(p)), removed: before.filter((p) => !perms.includes(p) && holds(actor, p)) });
    return { ok: true, id };
  }
  const slug = "role-" + Date.now().toString(36);
  try {
    const nid = Number(d.prepare("INSERT INTO roles (slug, name, is_system, created_at, updated_at) VALUES (?,?,0,?,?)").run(slug, name, t, t).lastInsertRowid);
    for (const p of perms) d.prepare("INSERT INTO role_permissions (role_id, perm) VALUES (?,?)").run(nid, p);
    audit(actor.id, "create", "roles", nid, { name, perms });
    return { ok: true, id: nid };
  } catch { return { ok: false, error: "تعذّر إنشاء الدور." }; }
}

export function deleteRole(actor: Holder & { id: number }, id: number): Res {
  const r = db().prepare("SELECT slug, is_system, name FROM roles WHERE id = ?").get(id) as { slug: string; is_system: number; name: string } | undefined;
  if (!r) return { ok: false, error: "الدور غير موجود." };
  if (r.is_system) return { ok: false, error: "الأدوار الأساسية ما بتتمسحش." };
  const n = (db().prepare("SELECT COUNT(*) c FROM user_roles WHERE role_id = ?").get(id) as { c: number }).c;
  if (n > 0) return { ok: false, error: `الدور ده مستخدم عند ${n} مستخدم. شيله منهم الأول.` };
  db().transaction(() => { db().prepare("DELETE FROM role_permissions WHERE role_id = ?").run(id); db().prepare("DELETE FROM roles WHERE id = ?").run(id); })(); // @destructive-approved: a custom role with no users, audited
  audit(actor.id, "delete", "roles", id, { name: r.name });
  return { ok: true };
}

const USERNAME = /^[a-z0-9][a-z0-9._-]{2,30}$/;
function rolesOk(actor: Holder & { id: number }, roleIds: number[]): string | null {
  if (!roleIds.length) return "اختار دور واحد على الأقل.";
  for (const rid of roleIds) {
    const r = db().prepare("SELECT slug FROM roles WHERE id = ?").get(rid) as { slug: string } | undefined;
    if (!r) return "دور غير موجود.";
    if (r.slug === "super-admin" && !actor.isSuper) return "الأدمن الأعلى بس هو اللي يمنح دور الأدمن الأعلى.";
    const perms = (db().prepare("SELECT perm FROM role_permissions WHERE role_id = ?").all(rid) as { perm: string }[]).map((x) => x.perm);
    const g = grantable(actor, perms);
    if (!g.ok && r.slug !== "super-admin") return `الدور «${r.slug}» فيه صلاحيات مش معاك.`;
  }
  return null;
}

export function saveUser(actor: Holder & { id: number }, id: number | null, f: { username: string; name: string; email: string; password: string; roleIds: number[] }): Res {
  const username = f.username.trim().toLowerCase();
  if (!USERNAME.test(username)) return { ok: false, error: "اسم المستخدم 3–31 حرف إنجليزي صغير وأرقام ونقطة وشرطة." };
  if (!f.name.trim()) return { ok: false, error: "الاسم مطلوب." };
  if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return { ok: false, error: "البريد غير صالح." };
  if (!id && f.password.length < 10) return { ok: false, error: "كلمة المرور 10 أحرف على الأقل." };
  if (id && f.password && f.password.length < 10) return { ok: false, error: "كلمة المرور 10 أحرف على الأقل." };
  const re = rolesOk(actor, f.roleIds);
  if (re) return { ok: false, error: re };
  const d = db(), t = now();
  const email = (f.email.trim().toLowerCase() || username + NO_EMAIL);
  try {
    if (id) {
      if (id === actor.id && !actor.isSuper) { const mine = loadHolder(id); if (f.roleIds.length !== mine.roles.length) return { ok: false, error: "ما تغيّرش أدوارك بنفسك." }; }
      if (isSuperUser(id) && !actor.isSuper) return { ok: false, error: "الأدمن الأعلى ما بيتلمسش من غيره." };
      d.transaction(() => {
        d.prepare("UPDATE admin_users SET username = ?, name = ?, email = ? WHERE id = ?").run(username, f.name.trim(), email, id);
        if (f.password) d.prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").run(hashPassword(f.password), id);
        d.prepare("DELETE FROM user_roles WHERE user_id = ?").run(id); // @destructive-approved: role links replaced as a set inside one transaction (audited)
        for (const r of f.roleIds) d.prepare("INSERT INTO user_roles (user_id, role_id) VALUES (?,?)").run(id, r);
      })();
      audit(actor.id, "update", "admin_users", id, { username, name: f.name.trim(), roleIds: f.roleIds, passwordChanged: !!f.password }); // the password itself is never logged
      return { ok: true, id };
    }
    let nid = 0;
    d.transaction(() => {
      nid = Number(d.prepare("INSERT INTO admin_users (email, name, password_hash, role, created_at, username, created_by) VALUES (?,?,?,?,?,?,?)").run(email, f.name.trim(), hashPassword(f.password), "editor", t, username, actor.id).lastInsertRowid);
      for (const r of f.roleIds) d.prepare("INSERT INTO user_roles (user_id, role_id) VALUES (?,?)").run(nid, r);
    })();
    audit(actor.id, "create", "admin_users", nid, { username, name: f.name.trim(), roleIds: f.roleIds });
    return { ok: true, id: nid };
  } catch (e) {
    return { ok: false, error: String((e as Error).message).includes("UNIQUE") ? "اسم المستخدم أو البريد مستخدم قبل كده." : "تعذّر الحفظ." };
  }
}

export function setUserDisabled(actor: Holder & { id: number }, id: number, disabled: boolean): Res {
  if (id === actor.id) return { ok: false, error: "ما تقدرش توقف نفسك." };
  if (isSuperUser(id) && !actor.isSuper) return { ok: false, error: "الأدمن الأعلى ما بيتلمسش من غيره." };
  db().prepare("UPDATE admin_users SET disabled_at = ? WHERE id = ?").run(disabled ? now() : null, id);
  audit(actor.id, disabled ? "disable" : "enable", "admin_users", id);
  return { ok: true };
}

export const touchLogin = (id: number) => { db().prepare("UPDATE admin_users SET last_login_at = ? WHERE id = ?").run(now(), id); };

/** "My account": change your own password (needs the current one). */
export function changeOwnPassword(userId: number, current: string, next: string): Res {
  const row = db().prepare("SELECT password_hash FROM admin_users WHERE id = ?").get(userId) as { password_hash: string } | undefined;
  if (!row || !verifyPassword(current, row.password_hash)) return { ok: false, error: "كلمة المرور الحالية غلط." };
  if (next.length < 10) return { ok: false, error: "كلمة المرور الجديدة 10 أحرف على الأقل." };
  if (next === current) return { ok: false, error: "اختار كلمة مرور مختلفة عن الحالية." };
  db().prepare("UPDATE admin_users SET password_hash = ? WHERE id = ?").run(hashPassword(next), userId);
  audit(userId, "password_change", "admin_users", userId); // never the password itself
  return { ok: true };
}
