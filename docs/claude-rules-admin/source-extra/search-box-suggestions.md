# every typed search box shows suggestions: before-searches, else 5 random, with title and picture (owner rule 2026-12-02)

> Portable rule; extends the table-filters rule (`61-16-table-filters-every-table-fuzzy-search.md`) to EVERY search box. Copy into the new project's `docs/claude-rules/` and merge a short line into its `CLAUDE.md`.

Owner: «على مستوى المشروع اى خانه بحث بالكتابه لازم يظهر قايمه اقتراحات … والمقترحات فيها المتشابه تبع القايمه وتحتها العنوان ولو فى صورة اظهرها كا مساعده على البحث. ولو حصل فيهم بحث قبل كده مع اول دوسه بشوف الى اتبحث قبل كده ولو اول مره بجيب 5 عشوائي»

**IMPORTANT — every box a person types in to search or filter (table name box, every «contains» box of a column, the places search, the content search, any picker with a search) opens a suggestion list under it. ONE shared component does it (never a bare `<input>` for a search):**
1. **First press / focus on an EMPTY box** → what was searched or opened from THIS box before (newest first, 5 at most, kept in this browser per box: `hugo.recent.<box>`), headed «Searched before». Nothing before → **5 random** items of that box's own list, headed «Suggestions». A list of 5 or fewer is just shown whole.
2. **While typing** → the similar ones of that box's own list (typos and Arabic spellings tolerated, both languages), at most 12; a free-text box also offers «Search for “…”» first.
3. **Each suggestion**: the matched value, the record's **title under it** (the other language for a bilingual title), the **record count** where the box filters a table, and the record's **picture** (a small 32px thumbnail with empty `alt`) when the record has one — it only helps to recognise it.
4. **Remembered**: a picked suggestion, Enter, or leaving the box with typed text is saved; a column box that filters as you type keeps filtering live. Keys: ↑ ↓ Enter Esc; mouse picks must not blur the box first.
5. A column box is NEVER a bare «Contains…» input: it is the same component with the column's distinct values as suggestions (titles under them). Number columns get no box at all (see the number-filters rule).
6. **Done means**: for each search box of the project — first press on a table with many records shows 5 random, pick one, reload, first press shows it under «Searched before»; type a typo → similar ones; a table with pictures shows the thumbnails.

HUGO implementation (React, `admin/`): `src/tables/Filters.tsx` (`Combo`), `src/tables/recent.ts` (`useRecent`, `randomOf`), `src/components/search/PlacesSearch.tsx`.
Why it was missed before: the table-filters rule asked for suggestions only inside a filter added from «Add filter» and said nothing about previous searches, random starters, pictures or the plain «contains» boxes; HUGO built suggestions for the name and choice boxes only.
7. **A box that filters a list shown right under it** (a page picker, an icon grid, a section's words, a person switcher): the visible list IS the suggestion list, so the box only adds the memory — «Searched before» buttons (5 per box) shown while it is empty (`useSearchMemory`, `admin/src/tables/SearchMemory.tsx`). A search with no list of its own (the content search) shows only the previous searches. Done 2026-12-02 for every search box of the HUGO dashboard.
