import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
process.env.ICAFE_DB_PATH = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "icafe-tbl-")), "t.db");
const { entity } = await import("../src/lib/entities.ts");
const { saveRow, listPage, deleteForever, trashRow, countsOf, suggest } = await import("../src/lib/crud.ts");
const T = await import("../src/lib/table-query.ts");
const D = await import("../src/lib/datetime.ts");

const faq = entity("faq")!;
const fd = (q: string) => { const f = new FormData(); f.set("question", q); f.set("answer", "ج"); f.set("published", "1"); return f; };
for (const q of ["شحن سريع", "دفع", "شحن دولي", "100% ضمان"]) await saveRow(faq, null, fd(q), 1);

test("state parses from the URL, rejects junk, and round-trips", () => {
  const s = T.parseState(faq, { q: " شحن ", sort: "evil;drop", dir: "desc", per: "7", page: "-3", show: "hidden", f_question: "x" });
  assert.equal(s.q, "شحن"); assert.equal(s.sort, "sort"); assert.equal(s.per, 25); assert.equal(s.page, 1);
  assert.match(T.qs(s, { page: 2 }), /page=2/);
  assert.ok(!T.qs(s).includes("per="), "defaults are left out");
});
test("search, wildcard literal, paging, counts", () => {
  assert.equal(listPage(faq, { q: "شحن" }).total, 2);
  assert.equal(listPage(faq, { q: "%" }).total, 1, "typed % is literal");
  assert.equal(listPage(faq, { perPage: 2 }).pages, 2);
  assert.equal(countsOf(faq).all, 4);
  assert.ok(suggest(faq, "question", "شحن").length === 2);
});
test("Cairo day range and 12-hour format", () => {
  const a = D.cairoDayStartUtc("2026-01-10")!;
  assert.equal(a, "2026-01-09T22:00:00.000Z");
  assert.equal(D.cairoDayStartUtc("2026-07-10"), "2026-07-09T21:00:00.000Z", "summer time");
  assert.match(D.fmtDateTime("2026-01-10T13:05:00Z"), /3:05 م/);
});
test("permanent delete only from the trash", () => {
  const id = listPage(faq, {}).rows[0].id as number;
  assert.equal(deleteForever(faq, id, 1).ok, false);
  trashRow(faq, id, 1);
  assert.equal(deleteForever(faq, id, 1).ok, true);
  assert.equal(countsOf(faq).all, 3);
});
