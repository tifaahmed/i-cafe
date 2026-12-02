// One structural test over the entity registry: a new table is NOT done until it passes (plan §1.1, rules sidebar-groups, row-see-on-site, delete-shows-the-child-rows, no-demo-wording, SEO tab).
import test from "node:test";
import assert from "node:assert/strict";
import { entities, NAV_GROUPS } from "../src/lib/entities.ts";

for (const e of entities) {
  test(`entity ${e.key} is complete`, () => {
    assert.ok(NAV_GROUPS.includes(e.group), "group must be one of NAV_GROUPS");
    assert.match(e.table, /^[a-z_]+$/);
    assert.ok(e.perm && e.icon && e.color, "perm, icon and colour are required");
    assert.equal(typeof e.siteLinks, "function", "siteLinks (\"on the site\" button) is required; return [] if the row has no public page");
    assert.ok(e.fields.some((f) => f.name === e.title), "title column must be a field");
    for (const c of e.searchable) assert.ok(e.fields.some((f) => f.name === c), `searchable column ${c} must be a field`);
    for (const f of e.fields) {
      assert.ok(!/مثال|demo|lorem|dummy/i.test(`${f.label} ${f.hint ?? ""}`), `${f.name}: no example/demo wording`);
      if (f.secret) assert.ok(!e.searchable.includes(f.name), `${f.name}: secrets are never searched`);
      if (f.type === "select" || f.type === "icon") assert.ok(f.options?.length, `${f.name}: choice fields need options`);
    }
    if (e.seo) {
      assert.ok(e.fields.some((f) => f.seo === "title"), "SEO table needs a seo:title field");
      assert.ok(e.fields.some((f) => f.seo === "description"), "SEO table needs a seo:description field");
      assert.ok(e.fields.some((f) => f.type === "slug"), "page table needs a slug");
    }
    for (const c of e.children ?? []) assert.ok(entities.some((x) => x.key === c.entity), `child entity ${c.entity} exists`);
    assert.ok(e.trash, "every table joins the single combined trash");
  });
}
test("entity keys, tables and perms are unique", () => {
  for (const k of ["key", "table", "perm"] as const) assert.equal(new Set(entities.map((e) => e[k])).size, entities.length, k);
});
