import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";

// A throw-away database: the real data/icafe.db is never touched by tests.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "icafe-test-"));
process.env.ICAFE_DB_PATH = path.join(dir, "t.db");

const { db } = await import("../src/lib/db.ts");
const { listPage } = await import("../src/lib/crud.ts");
const { entity } = await import("../src/lib/entities.ts");
const { checkField } = await import("../src/lib/rules.ts");

const faq = entity("faq")!;
const ins = db().prepare("INSERT INTO faq_items (question, answer, sort, published, created_at, updated_at) VALUES (?,?,?,?,?,?)");
for (let i = 1; i <= 30; i++) ins.run(i === 7 ? "100% عسل_خالص" : `سؤال ${i}`, "جواب", i, 1, "2026-01-01", "2026-01-01");

test("listPage paginates and counts", () => {
  const p = listPage(faq, { perPage: 10, page: 2 });
  assert.equal(p.total, 30); assert.equal(p.pages, 3); assert.equal(p.rows.length, 10);
  assert.equal(listPage(faq, { perPage: 10, page: 99 }).page, 3, "page is clamped");
});
test("listPage search treats % and _ literally", () => {
  assert.equal(listPage(faq, { q: "100%" }).total, 1);
  assert.equal(listPage(faq, { q: "%" }).total, 1, "a typed % must not match everything");
  assert.equal(listPage(faq, { q: "_" }).total, 1);
});
test("listPage ignores unknown sort/filter columns (no SQL injection)", () => {
  const p = listPage(faq, { sort: "id; DROP TABLE faq_items", filters: { "x) OR 1=1 --": "1" } });
  assert.equal(p.total, 30);
  assert.equal((db().prepare("SELECT COUNT(*) c FROM faq_items").get() as { c: number }).c, 30);
});
test("trash view is separate from the live list", () => {
  db().prepare("UPDATE faq_items SET deleted_at = ? WHERE id <= 3").run("2026-02-02");
  assert.equal(listPage(faq).total, 27);
  assert.equal(listPage(faq, { trashed: true }).total, 3);
});
test("shared validation rules", () => {
  const f = (o: object) => ({ name: "x", label: "س", type: "text", ...o }) as never;
  assert.match(checkField(f({ required: true }), "")!, /مطلوب/);
  assert.equal(checkField(f({ type: "slug" }), "about-us"), null);
  assert.ok(checkField(f({ type: "slug" }), "عن"));
  assert.ok(checkField(f({ type: "url" }), "javascript:alert(1)"));
  assert.ok(checkField(f({ seo: "description" }), "قصير"));
  assert.equal(checkField(f({ seo: "title", maxLength: 58 }), "عنوان مناسب"), null);
});
