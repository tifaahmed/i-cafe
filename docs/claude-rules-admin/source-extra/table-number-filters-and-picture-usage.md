# table filters: no «contains» box on numbers; pictures show where they are used (owner rule 2026-12-02)

> Portable rule. Copy this file into the new project's `docs/claude-rules/` and merge a short line into its `CLAUDE.md`. Replace project names with the new project's.

Owner (pasting the filter panel with «Width / Height / Size (KB) — Contains…»): «شيل الخانات ديه من الفلتره وحطها تبع قوانين كلود عشان متتكررش هنا وريموت».

**IMPORTANT — in every dashboard table's filter panel:**
1. **A number column (width, height, size, count, price…) NEVER gets a «Contains…» text box.** Typing «16» to find «1600» is meaningless. A number is filtered by a from–to pair (min / max), by a counter, or not at all; sorting is already in the column header. Date columns already use from / to.
2. A text-like column (name, file name, description) keeps its «Contains…» box; a yes/no or few-choices column gets a drop-down (never a text box).
3. **A table of pictures / files has an «In use / Not used» yes-no column and its drop-down filter and counters.** «In use» = any record points at the file, trashed records included (restoring one must find its picture). ONE helper computes the used ids, so the filter, the counters, the record page and the delete warning agree. A new collection with a picture field is added to that helper.
4. **Deleting a picture or file lists WHERE it is used** (each record, with a link to edit it, trashed ones marked «in the trash»; up to 20, then «and N more») and offers to remove those links; a not-used file just says it can be deleted.
5. **Done means**: open the table's filter panel and check no number column has a text box; one picture in use and one not → the filter splits them; the delete dialog of the used one shows the records.

HUGO implementation (Payload): `admin/src/tables/Filters.tsx` (`boxes` excludes `number` and `date`), `admin/src/tables/usage.ts` (`usedMedia`), column `used` in `admin/src/tables/config.ts`, references + clean-up in `admin/src/endpoints/records.ts`, dialog in `admin/src/tables/DeleteDialog.tsx`.
