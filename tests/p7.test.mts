import test from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
process.env.ICAFE_DB_PATH = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "icafe-p7-")), "p.db");
const { db } = await import("../src/lib/db.ts");
const X = await import("../src/lib/site-extras.ts");
const A = await import("../src/lib/ui-admin.ts");
const T = await import("../src/lib/ui-text.ts");
const { saveRow } = await import("../src/lib/crud.ts");
const { entity } = await import("../src/lib/entities.ts");

test("contact channel: GPS validated, map only when both coordinates are valid, hidden ones not shown", async () => {
  const e = entity("channels")!;
  const fd = (o: Record<string, string>) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); f.set("published", "1"); return f; };
  assert.equal((await saveRow(e, null, fd({ kind: "location", label: "الفرع", value: "القاهرة", lat: "300", lng: "31" }), 1)).ok, false);
  const ok = await saveRow(e, null, fd({ kind: "location", label: "الفرع", value: "القاهرة", lat: "30.04", lng: "31.23" }), 1);
  assert.ok(ok.ok);
  await saveRow(e, null, fd({ kind: "phone", label: "خدمة العملاء", value: "+201001234567" }), 1);
  const list = X.getChannels();
  assert.equal(list.length, 2);
  assert.ok(X.mapSrc(list.find((c) => c.kind === "location")!)?.includes("openstreetmap.org/export/embed"));
  assert.equal(X.mapSrc(list.find((c) => c.kind === "phone")!), null);
  assert.equal(X.channelHref(list.find((c) => c.kind === "phone")!), "tel:+201001234567");
  db().prepare("UPDATE contact_channels SET published = 0").run();
  assert.equal(X.getChannels().length, 0, "hidden = not on the site, but the rows stay");
});
test("form messages: validation, duplicate newsletter ignored, rate limit", () => {
  assert.equal(X.saveMessage("newsletter", { email: "bad" }, "1.1.1.1").ok, false);
  assert.ok(X.saveMessage("newsletter", { email: "a@b.co" }, "1.1.1.1").ok);
  assert.ok(X.saveMessage("newsletter", { email: "a@b.co" }, "1.1.1.1").ok);
  assert.equal((db().prepare("SELECT COUNT(*) c FROM form_messages").get() as { c: number }).c, 1);
  assert.equal(X.saveMessage("contact", { email: "a@b.co", message: "x" }, "2.2.2.2").ok, false);
  for (let i = 0; i < 10; i++) X.saveMessage("contact", { email: "c@d.co", message: "رسالة طويلة كفاية" }, "3.3.3.3");
  assert.equal(X.saveMessage("contact", { email: "c@d.co", message: "رسالة طويلة كفاية" }, "3.3.3.3").ok, false);
});
test("ui texts: override, empty falls back to default, unknown key refused, audited", () => {
  const key = "contact.send";
  assert.equal(T.fill(T.UI_DEFAULTS[key]), "إرسال");
  assert.ok(A.saveUiText(1, key, "ابعت").ok);
  assert.equal(A.listUiTexts().find((r) => r.key === key)!.value, "ابعت");
  assert.ok(A.resetUiText(1, key).ok);
  assert.equal(A.listUiTexts().find((r) => r.key === key)!.value, "إرسال");
  assert.equal(A.saveUiText(1, "nope.nope", "x").ok, false);
  assert.equal(T.fill("{n} منتج", { n: 3 }), "3 منتج");
  assert.ok((db().prepare("SELECT COUNT(*) c FROM audit_log WHERE entity='ui_texts'").get() as { c: number }).c >= 2);
});
