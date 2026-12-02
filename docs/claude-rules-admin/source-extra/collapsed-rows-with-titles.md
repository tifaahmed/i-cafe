# repeated rows start closed, and each closed row shows its title (owner rule 2026-12-02)

> Portable rule. Copy this file into the new project's `docs/claude-rules/` and merge a short line into its `CLAUDE.md`. Replace project-specific names (components, paths) with the new project's.

Owner: «لو حاله زي كده اظهر فى الاول الكل مقفول وحط العنوان على السطر عشان اشوفه وهو مقفول … طبق ده على كل الصفحات» (example: a service's «Items» tab, `/admin/collections/services/1?tab=2`).

**IMPORTANT — every list of repeated rows in a dashboard form (sub-services, benefits, steps, FAQ, menu links… anything the person can add / remove / reorder) opens with ALL rows CLOSED, and the closed line of each row shows that row's own title.**

1. **Closed first**: on opening the page (and after adding no row) every row is collapsed; the person opens one, or uses the list's «open all / close all» if the tool has it. A new row the person has just added opens, so they can type in it.
2. **The title is on the closed line**: «<number>. <the row's title>» — the first filled of title / name / question / label / text, in the screen language (Arabic screen → the Arabic value; empty → the other language), else «#<number>». Never a bare «Item 1» for a row that has a title.
3. **One shared place, not per page**: ONE helper gives every list field these two settings and ONE row-title component reads the row; a new list field uses the helper, so every page behaves the same. Never set it by hand on a single field.
4. **All pages**: collections, globals, nested lists inside a row, and the «create» as well as the «edit» pages.
5. **Done means**: a record with many rows opens short (all closed, titles readable), a row with an empty title shows «#n», Arabic and English screens, a phone width.

Hugo implementation (Payload): `admin/src/fields/list.ts` (`listAdmin` = `initCollapsed: true` + `RowLabel`) and `admin/src/components/RowTitle.tsx`; every `type: 'array'` uses `admin: listAdmin`.
Remote Pro Ai: apply it to every repeated-row editor in `Modules/*/resources/js` (one shared collapsible-row component with a title slot; no per-form copies).
