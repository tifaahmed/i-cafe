import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "icafe-perm-"));
process.env.ICAFE_DB_PATH = path.join(dir, "p.db");
const { db } = await import("../src/lib/db.ts");
const U = await import("../src/lib/users.ts");
const P = await import("../src/lib/permissions.ts");
const { hashPassword } = await import("../src/lib/auth-hash.ts");

const mk = (username: string, role: string) => {
  const id = Number(db().prepare("INSERT INTO admin_users (email, name, password_hash, role, created_at, username) VALUES (?,?,?,?,?,?)").run(username + "@t", username, hashPassword("x".repeat(12)), role, "2026-01-01", username).lastInsertRowid);
  return id;
};
const superId = mk("boss", "super"), editorId = mk("ed", "editor"), adminId = mk("adm", "editor");
U.ensureRoles(true);
const roleId = (slug: string) => (db().prepare("SELECT id FROM roles WHERE slug = ?").get(slug) as { id: number }).id;
db().prepare("DELETE FROM user_roles WHERE user_id = ?").run(adminId); // @destructive-approved: test fixture
db().prepare("INSERT INTO user_roles (user_id, role_id) VALUES (?,?)").run(adminId, roleId("admin"));
const actor = (id: number) => ({ id, ...U.loadHolder(id) });

test("built-in roles exist and legacy roles were mapped", () => {
  assert.ok(U.loadHolder(superId).isSuper);
  assert.ok(!U.loadHolder(editorId).isSuper);
  assert.ok(P.holds(actor(editorId), "faq.edit"));
  assert.ok(!P.holds(actor(editorId), "faq.delete"), "editor has no permanent delete");
  assert.ok(!P.holds(actor(editorId), "users.view"));
  assert.ok(!P.holds(actor(adminId), "otp.view"), "OTP stays with the top admin");
  assert.ok(P.holds(actor(superId), "otp.view"));
});
test("nobody grants a permission they do not hold", () => {
  const r = U.saveRole(actor(adminId), null, "تجربة", ["otp.view"]);
  assert.equal(r.ok, false);
  assert.equal(U.saveRole(actor(adminId), null, "ممكن", ["faq.view", "faq.edit"]).ok, true);
});
test("an admin cannot give super-admin, touch a super user, or disable themself", () => {
  assert.equal(U.saveUser(actor(adminId), null, { username: "newone", name: "x", email: "", password: "p".repeat(12), roleIds: [roleId("super-admin")] }).ok, false);
  assert.equal(U.setUserDisabled(actor(adminId), superId, true).ok, false);
  assert.equal(U.setUserDisabled(actor(adminId), adminId, true).ok, false);
  assert.equal(U.saveUser(actor(adminId), superId, { username: "boss", name: "b", email: "", password: "", roleIds: [roleId("editor")] }).ok, false);
});
test("a user can be created by username without an email", () => {
  const r = U.saveUser(actor(superId), null, { username: "cashier1", name: "كاشير", email: "", password: "p".repeat(12), roleIds: [roleId("editor")] });
  assert.ok(r.ok);
  const row = U.listUsers().find((u) => u.username === "cashier1")!;
  assert.equal(U.displayEmail(row.email), "");
});
test("passwords never reach the audit log", () => {
  const rows = db().prepare("SELECT detail FROM audit_log").all() as { detail: string | null }[];
  assert.ok(rows.every((r) => !String(r.detail).includes("pppppppp")));
});
test("every entity has all its verbs in the registry and the editor cannot delete system things", () => {
  const all = new Set(P.allPerms());
  assert.ok(all.has("pages.trash") && all.has("users.disable") && all.has("roles.edit"));
  assert.ok(!P.holds(actor(editorId), "roles.edit"));
});
