import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

process.env.ICAFE_DB_PATH = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "ic-reorder-")), "t.db");
const { db } = await import("../src/lib/db.ts");
const { getRow, reorder } = await import("../src/lib/crud.ts");
const { entity } = await import("../src/lib/entities.ts");

test("reorder moves only the given rows into the new order, keeping their positions", () => {
  const e = entity("faq")!;
  const add = db().prepare("INSERT INTO faq_items (question, answer, sort, published, created_at, updated_at) VALUES (?,?,?,1,'x','x')");
  const [a, b, c, other] = [10, 20, 20, 99].map((s, i) => Number(add.run("q" + i, "a", s).lastInsertRowid));
  assert.equal(reorder(e, [c, a, b], 1), true);
  assert.deepEqual([c, a, b].map((id) => getRow(e, id)!.sort), [10, 20, 21]);
  assert.equal(getRow(e, other)!.sort, 99);
  assert.equal(reorder(e, [a, a], 1), false);
  assert.equal(reorder(e, [a, 123456], 1), false);
});
