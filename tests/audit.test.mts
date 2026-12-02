import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "icafe-audit-"));
process.env.ICAFE_DB_PATH = path.join(dir, "a.db");
const { db, audit, redact } = await import("../src/lib/db.ts");
const E = await import("../src/lib/errors.ts");
const { saveRow, revertRow, getRow } = await import("../src/lib/crud.ts");
const { historyOf, revertValues } = await import("../src/lib/history.ts");
const { entity } = await import("../src/lib/entities.ts");

test("audit log is append-only (database refuses update and delete)", () => {
  audit(null, "x", "t", 1, { a: 1 });
  assert.throws(() => db().prepare("UPDATE audit_log SET action = 'y'").run(), /append-only/);
  assert.throws(() => db().prepare("DELETE FROM audit_log").run(), /append-only/);
});
test("secrets are redacted before they are logged", () => {
  const r = redact({ name: "a", password: "p", nested: { api_key: "k", token: "t", ok: 1 }, list: [{ password_hash: "h" }] });
  assert.equal(JSON.stringify(r).includes('"p"'), false);
  assert.equal((r as any).nested.ok, 1);
  assert.equal((r as any).nested.token, "••••••");
});
test("the same problem is one row with a count, and a solved one reopens when it returns", () => {
  E.recordProblem("browser", "boom 123456789012", "stack", "/a/1");
  E.recordProblem("browser", "boom 123456789012", "stack", "/a/2");
  let rows = E.listProblems();
  assert.equal(rows.length, 1); assert.equal(rows[0].count, 2);
  assert.ok(!rows[0].message.includes("123456789012"), "long numbers are scrubbed");
  E.resolveProblem(1, rows[0].id, true);
  assert.equal(E.listProblems({ resolved: false }).length, 0);
  E.recordProblem("browser", "boom 123456789012", "stack", "/a/3");
  rows = E.listProblems({ resolved: false });
  assert.equal(rows.length, 1, "reopened by itself");
});
test("history shows from -> to and a revert puts the old values back (and is itself audited)", async () => {
  const faq = entity("faq")!;
  const fd = (q: string, a: string) => { const f = new FormData(); f.set("question", q); f.set("answer", a); f.set("published", "1"); return f; };
  const c = await saveRow(faq, null, fd("سؤال أول", "جواب"), 1); assert.ok(c.ok);
  await saveRow(faq, c.id!, fd("سؤال معدّل", "جواب"), 1);
  const h = historyOf(faq, c.id!);
  const up = h.find((x) => x.action === "update")!;
  assert.deepEqual(up.changes.map((x) => [x.field, x.from, x.to]), [["السؤال", "سؤال أول", "سؤال معدّل"]]);
  assert.ok(up.canRevert);
  const v = revertValues(faq, up.id, c.id!)!;
  assert.ok(revertRow(faq, c.id!, v, 1));
  assert.equal(getRow(faq, c.id!)!.question, "سؤال أول");
  assert.equal(historyOf(faq, c.id!)[0].action, "update");
});
