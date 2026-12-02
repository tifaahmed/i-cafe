# dashboard forms stay clear: fields grow with the width, useless fields are hidden, tabs explain what they change (owner rule 2026-12-02)

> Portable rule. Copy into the new project's `docs/claude-rules/` and merge a short line into its `CLAUDE.md`.

Owner, in the HUGO dashboard: «لما بقفل العمود الجانبى الخانات مش بتكبر، صلحه فى الكل» · «الموضوع مش مفهوم تماما وصعب على اى حد يفهم اى يعدل عليه … وضح الدنيا وأظهر بالأمثلة» · «ادام مجرد منظر يبقى ملهاش لزمه شيل الخانات المقفولة مع التحذير».

1. **Fields grow with the width.** The grid of a form's fields must stretch its cells to fill the row: `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))`, never `auto-fill` (it keeps empty columns, so closing the side column or a wider screen leaves fields the same small size). A bilingual Arabic / English pair always splits the full width 50 / 50. Test: close the side column and measure the field widths grow.
2. **A field that changes nothing on the site is NOT shown.** Leftovers from an old design are hidden from the form (the data stays; the field is still sent with the form), not shown as read-only greyed boxes with a warning. If the owner asks for removal of the data itself, take a verified backup and use a migration first.
3. **A tab whose fields are not obvious explains itself**: for each field that really changes something, one short paragraph says where it shows and what changes, with ONE concrete example («pick Branding and Creative design → two cards appear under “Related services”»), and what happens when it is empty. A list of pages/records is chosen by their names (ticks, grouped, with a search), never by typing raw paths. Before writing the help, find out in the code what the field really does; if nothing, apply rule 2.
4. **Done means**: the tab opened in the browser in both languages; every visible field has an effect you can name; the side column closed gives wider fields.

HUGO implementation: `admin/src/app/(payload)/custom.css` (`.render-fields`), `admin/src/collections/Services.ts` (`layout` / `recipe` hidden, `related` with `PagePicker` + hint).
