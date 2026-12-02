# UI rules — layout & RTL pitfalls (reusable in other projects)

Each rule = symptom → root cause → fix → how it is enforced. Add new ones here when a UI bug is fixed.

## 1. A wide table runs off the screen (worst in Arabic / RTL)
- **Symptom:** a list with many columns (`/admin/auctions` in Arabic) is cut off at the screen edge; the page itself scrolls sideways and part of it can't be reached.
- **Root cause:** the page container (`<main>` / `SidebarInset`) is a **flex item** (`flex-1`). A flex item has `min-width: auto`, so it can't be narrower than its content: the wide table stretches the whole page instead of scrolling inside the table's own `overflow-x-auto` wrapper. In RTL the overflow goes to the left, off-screen and unreachable.
- **Fix:** give every flex child that holds scrollable/wide content `min-w-0` (and `overflow-x-auto` on the table wrapper). Here: `<AppContent variant="sidebar" dir={dir} className="min-w-0">` in `layouts/app/app-sidebar-layout.tsx`; tables always go through `components/admin/data-table.tsx` (`DataTable` = `overflow-x-auto`). Do not edit `components/ui/*` — pass `className` from outside.
- **General rule:** *flex or grid child + content that can be wider than the screen (tables, code, long unbroken text, images) ⇒ `min-w-0` on the child.* Grid equivalent: `grid-cols-[minmax(0,1fr)]`.
- **Enforced by:** `StructureTest::test_admin_page_container_can_shrink_so_wide_tables_scroll_inside_it`.

## 2. RTL checklist for any admin page
- Frame never flips (sidebar left, page right); only text direction follows the language (CLAUDE.md §13).
- Use logical CSS inside pages: `ms-/me-/ps-/pe-`, `text-start/text-end`, never `ml-/mr-/text-left/text-right`.
- Test every new list/form at a narrow width in **both** languages before calling it done.

## 3. Wide tables: let the user choose the columns (no sideways scrolling)
- **Rule:** every dashboard table has a "Columns" menu (checkbox per column). The choice is stored in `localStorage` (`remote_pro_ai.columns:{locale}:{pathname}`), never expires, and is applied with a generated `<style>` using `:nth-child` so it also works for rows loaded later. Implemented once in `components/admin/data-table.tsx`; pages only write `<Th>` labels.
- **Pitfalls:** hide cells with `:not([colspan])` or the "Nothing here yet" row disappears with column 1; key the saved choice by label (not index) so adding a column later doesn't shift it; wrap `localStorage` in try/catch (private windows).
- **Also:** page size is chosen with the rows-per-page select (default 10, max 100) — see `docs/CRUD-RULES.md`.
- **Enforced by:** `StructureTest::test_data_table_has_a_persistent_column_picker`.

## 4. Delete (destructive) button looks empty — red text on a red background
- **Symptom:** the Delete button on a show page is a plain red block, the label can't be read.
- **Root cause:** `<Button variant="destructive">` is `bg-destructive text-destructive-foreground`, and in `Modules/Admin/resources/css/admin.css` (light mode) `--destructive-foreground` had the same value as `--destructive`.
- **Fix:** `*-foreground` is the colour of text/icons drawn ON that background, so it must contrast with it: white (`oklch(0.985 0 0)`) on the red in light AND dark (dark red = `oklch(0.505 0.213 27.518)`). Fix the token in `admin.css`; don't edit `components/ui/button.tsx`.
- **General rule:** for every `--x` / `--x-foreground` pair, foreground ≠ background and contrast ≥ 4.5:1 in both themes. Soft red buttons in tables use `.btn-delete` (red text on a 10 % red tint) instead.
- **Enforced by:** `StructureTest::test_destructive_button_text_is_readable_on_its_background`.

## 5. Tables: a button switches between rows and items (cards) — on every screen size
- **Rule:** the toolbar of a table — the **Rows | Items** switch, the cards-per-line buttons and the Columns menu — is **always under the table, on ONE line together with the pagination** (`data-table-toolbar` = rows per page + total · page links · switch/per-line/Columns, rendered after the `<table>` by `<DataTable meta={items.meta}>`; it only wraps on a narrow phone). Never above the table, and never a separate pagination row under it (it used to be two lines). Every dashboard table has the **Rows | Items** switch (two icon buttons next to "Columns") **visible on desktop and phones**. *Rows* = the normal table, *Items* = each row as a card (`label: value` lines): stacked on phones, a responsive grid (`repeat(var(--per-row), minmax(0, 1fr))`) on desktop. In *Items* view four more buttons **1 | 2 | 3 | 4** choose the cards per line (`data-per-row`, phones are capped at 2). Nothing chosen yet → cards + 1 per line on phones (< 768px), rows + 3 per line on desktop. **Saved per page in `localStorage` with no expiry** (`remote_pro_ai.table-view:{path}`, `remote_pro_ai.table-per-row:{path}`, plus the column picker and `admin.filters.open:{path}`); `localStorage` is not the page cache, so `flushPages` never clears it.
- **How:** `DataTable` sets `data-table-view="cards|table"` and writes each column's label into a `--label` CSS variable (`:nth-child` rules generated from the `<thead>` labels); `admin.css` turns `table/tr/td` into blocks and prints `content: var(--label)` before each cell, with the grid in `@media (min-width: 768px)`. No per-page markup.
- **Pitfalls:** the toolbar (switch, per-row buttons, Columns) must `flex-wrap`, or on a phone it overflows past the screen edge; the switch was once `md:hidden` (phones only) so nobody saw it on desktop — never hide it by breakpoint; the column-picker's `display:none` must be `!important` or the card `display:flex` wins and hidden columns reappear; keep the empty-state `td[colspan]` centred; the actions cell has an empty label, so it shows no caption.
- **Changing the default:** `readView()` fallback in `components/admin/data-table.tsx`.
- **Enforced by:** `StructureTest::test_data_table_switches_between_rows_and_cards`.

### 5b. Translated values: one column, current language big, 3 lines then "See more"
A pair `x_ar` / `x_en` is ONE column. Use `<Td><BilingualCell ar={row.x_ar} en={row.x_en} /></Td>` and `<Th sort={col('x_ar', 'x_en')}>` (`const col = useLangColumn()`).
The language in use is the big bold line, the other small and muted; each line is clamped to 3 lines (`-webkit-line-clamp`), "See more" appears only when the text is cut
and adds 3 lines per click ("See less" once everything shows). In the Items (cards) view the single column keeps one `label: value`. Never two columns
(`Title (Arabic)` + `Title (English)`), never `String(row.title_ar)` in a cell. Pitfall fixed here: the cell needs `min-w-48 max-w-md` or Arabic text collapses to a thin column.

## 6. Text must never leave its box (long titles, URLs, Arabic + English, unbroken words)
- **Symptom:** a long page title / URL in a card (dashboard "Most visited pages") runs out of the card and over its neighbour or off the page. Not acceptable, anywhere.
- **Root cause:** same as rule 1 — a **flex or grid child has `min-width: auto`**, so it grows to fit its text instead of shrinking; `truncate` alone does nothing on such a child, and a `grid` row whose track is `auto` is stretched by its widest child.
- **Fix, every time you render text of unknown length:**
  1. every ancestor flex/grid child up to the card gets `min-w-0`; a grid row/list item that holds text gets `grid-cols-[minmax(0,1fr)]` (or is a block);
  2. the text element is `min-w-0 flex-1` and either **wraps** (`break-words`, preferred — nothing is hidden) or is cut with `truncate` **plus `min-w-0`** and a `title`/tooltip with the full text; the number/icon beside it is `shrink-0`;
  3. URLs / slugs / codes use `break-all` (they have no spaces to wrap at); table cells that must not grow use `max-w-*` + `break-words`.
- **Dashboard tiles and ranked lists are ONE line**: `block min-w-0 truncate` + `title` with the full text (a tile whose text can be a page title or a name must never wrap to several lines); when the text names a page/record it is a real `<a>` (`target="_blank" rel="noopener noreferrer"` for a public page) so a click opens it.
- **Test it:** put a 120-character title and a 60-character word without spaces in the data, in both languages, at 360px wide, before calling a card/list done.
- **Enforced by:** `StructureTest::test_truncated_text_can_shrink` (every `truncate` in the dashboard components/pages also carries `min-w-0`, `block` or a `max-w-*`).

## 7. "Loaded fresh from the server" on every page, even when the page came from the cache
- **Symptom:** the cache toast says the page was fresh at every navigation (and showed two toasts, "fresh" + "from the cache"), although the click made no request.
- **Root cause:** the "first load" notice was sent from a `useEffect` in a component inside the page layout. Every admin page renders its own `<AppLayout>`, so the layout **remounts on every navigation** and the effect fired each time. Router events were also only started from that remounting component, so navigations before the first mount (login redirect) were missed or announced twice.
- **Fix:** anything that must happen **once per app load** lives at module level, never in a layout/page effect: `startCacheLog()` is called in `Modules/Admin/resources/js/admin.tsx` at start-up; the first-load notice is `announceFirstLoad()` in `lib/cache-log.ts` (once, and skipped if a navigation already announced itself). The "from cache / fresh" decision is only made in the router `before` + `navigate` events.
- **General rule:** *a layout that each page renders itself remounts on every navigation — never put once-per-load logic (analytics, notices, subscriptions) in a layout/page effect without a module-level guard; start global listeners in the entry file.*
- **How to verify** (a real browser, not just tests): log in, hover a sidebar link, click it → the toast must say "from the cache" and no `X-Inertia` request is sent; a second click on a visited page → still from the cache, one toast only.
- **Enforced by:** `StructureTest::test_cache_notices_are_started_once_at_app_start_not_per_page`.

## 7. Phone: the sidebar button must be impossible to miss
- **Rule:** under 768px the sidebar toggle (`<SidebarTrigger>` in `components/app-sidebar-header.tsx`) is **big** (3rem, icon 1.6rem), has a **rainbow border that keeps rotating**, and **pulses + wobbles forever**, so nobody has to hunt for the menu. Desktop keeps the normal small button.
- **How:** the header passes `className="sidebar-trigger-attention"`; everything else lives in `Modules/Admin/resources/css/admin.css` (`@property --trigger-angle` + `conic-gradient` border-box under a card-coloured padding-box, `trigger-spin` and `trigger-pulse` keyframes, all inside `@media (max-width: 767px)`). Don't edit `components/ui/sidebar.tsx` (shadcn) — style from outside.
- **Pitfalls:** the selector is `button.sidebar-trigger-attention` (and `… svg`) so it beats the button's own `h-7 w-7` / `[&_svg]:size-4` utilities without `!important`; the rainbow hues are the one intentional exception to "theme tokens only" and stay in the CSS file, never in TSX; `prefers-reduced-motion` removes the animation but keeps the size and border (accessibility).
- **Enforced by:** `StructureTest::test_phone_sidebar_button_is_big_and_animated`.

## 8. A button next to an input does nothing when you click it (the input's blur moves it away)
- **Symptom:** the "Reset" button under a required input does nothing the first time (the old value never comes back).
- **Root cause:** pressing the button first blurs the input → its `onBlur` validation shows an error line above the button → the button moves down before `mouseup`, so the browser never fires `click` on it.
- **Fix:** buttons placed right under/next to an input act on `onMouseDown` (with `preventDefault()` so the input keeps focus) and also on `onClick` for the keyboard; or reserve the error's space. 
- **Enforced by:** `StructureTest::test_edit_forms_show_old_values_with_reset`.

## 8. A form goes blank after "Save and stay" (and the next save sends almost nothing)
- **Symptom:** on an edit page the user saves with **Save and stay**; the page stays but every input is empty. They type in one field and save again → the server answers *"The title field is required"* for every other field, and the Advanced report's payload holds only the field they just typed (plus the nulled file fields). The database was never touched, but it looks like all the data was deleted.
- **Root cause:** Inertia's `form.setData({ a: 1 })` — the **object form REPLACES the whole form data**, it does not merge. The success handler of "Save and stay" reset the file fields with `form.setData({ cover: null, seo_image: null })`, so afterwards the form held only those keys. (`setData('field', value)` and `setData((data) => ({ ...data, … }))` are the safe forms.) The generator emitted the same line for every model with an image/file field.
- **Fix, in every project that uses Inertia `useForm`:**
  1. never call `setData({…})` with an object; write `setData((data) => ({ ...data, a: 1, b: 2 }))` or one `setData('a', 1)` per field;
  2. make the project's form hook safe for good: `useAdminForm` returns a `setData` that **merges** an object (and still lets a function replace) — copy that wrapper when you copy the hook;
  3. fix the **generator** that emitted it, not just the page (CLAUDE.md §12).
- **Detect it fast next time:** the Advanced report now carries `formState.missingFields` (fields the saved record has but the form no longer holds) and a `trail` (rule 9) that shows *saved → form:set-data → submit:start with missingFields* in order.
- **Enforced by:** `StructureTest::test_forms_never_replace_their_whole_data` (no `setData({` in admin TSX, in the hook, or in the generator; the hook must merge).

## 9. The Advanced error report keeps a trail of what happened
- **Rule:** the "i" popup's **Advanced** tab (and its Copy button) must tell the developer *how the user got there*, not only the last request. `Modules/Admin/resources/js/lib/activity-trail.ts` keeps a ring buffer of the last 60 events in `sessionStorage` (survives Inertia visits and a reload): page opened / navigated / HTTP or network error, form opened, field changed (name + value cut to 60 chars; **secrets are never recorded** — same `SECRET` pattern as the payload), field invalid, field reset, submit started (method, url, field count, **missing fields**), blocked by browser validation, waiting for / confirmed / cancelled in the confirm popup, saved, failed (errors, message, request id), and AI fills. Typing in one field folds into a single entry with a count so the buffer isn't flooded.
- **Report shape:** `{ …submit, formState: { expectedFields, sentFields, missingFields }, trail: [{ t, event, detail?, count? }], requestId, server, note }`. `requestId` ties it to every line in `storage/logs/laravel.log` of that request.
- **When you add a feature that changes form data or sends a request** (a new button, a new fetch), call `trail('area:event', { … })` at its start, its result and its failure so the report stays complete; never put a secret in `detail`.
- **To reuse in another project:** copy `lib/activity-trail.ts`, call `startActivityTrail()` once at the app's entry, and add the `trail` / `formState` fields to the form hook's failure report and to the Advanced JSON.
- **Enforced by:** `StructureTest::test_advanced_report_keeps_an_activity_trail`.

## 8. Shared inputs and rich text
- **One file per input type** in `components/admin/fields/` (`text`, `textarea`, `number`, `date`, `checkbox`, `select`, `password`, `file`, `image`, `rich-text`). They all use `useField(form, name, lang)` (value, change, blur validation, error, `aria-invalid`/`aria-describedby`) and render `<FormField>` (label + red star + translated error + "Old value / Reset"). Add behaviour THERE, never in a page. Pitfall fixed here: the login "Remember me" box had no state at all because it was a bare `<Checkbox>`; as `<CheckboxField>` it is bound to the form like any other field.
- **Adding an input type:** new `fields/{type}-field.tsx` (props = `FieldBase` + the native props), a line in `make:feature`'s `formInput()`, the type in `StructureTest::test_every_dashboard_input_comes_from_its_shared_field_file`.
- **Rich text:** `<RichTextField>` for anything that stores HTML. Pictures upload to the storage (`/admin/editor-images`), the HTML holds only `<img src="/storage/editor/{uuid}.jpg" width height data-align alt>`. A picture is inline (several per line); the bar above the text edits width / height / proportions / alt / alignment; a corner handle drags the size. `inline` mode drops paragraphs (line breaks become `<br>`); empty = `''`. The server cleans with `SafeHtml` (never `strip_tags`), and rewrites `width="50%"` into a style. Lists/tables show `htmlToText()`, show pages `<Bilingual html>` / `<HtmlContent>`.
- Pitfalls: the editor's `value` can change from outside (Reset) — `useEffect` calls `setContent(value, { emitUpdate: false })`; hundreds of editors on a page (Site page → Content) are mounted lazily; `window.addEventListener('resize')` in `BilingualCell` is cleaned up; never `<img>` in admin TSX except the editor's node view (allow-listed).

## 9. Page folders (create and edit share nothing)
- `pages/{models}/{index,show,trash,create,edit}/index.tsx`, `create|edit/form.tsx`, `create|edit/rules.ts`, `trash/actions.tsx`, `types/{model}.ts`. Open `edit/` and you see the whole edit page: state + submit, the form, the validation.
- Why not one shared form: the two pages drift (edit has the old-value / confirm popup, SEO outdated banner, `track: true`; create has none of it) and a shared form needs flags for both. Duplicated markup is the price; the shared part is the field components (`components/admin/fields/*`) — that is where behaviour belongs.
- Pitfalls: Inertia's `ensure_pages_exist` cannot see `…/index.tsx` (turned off, replaced by a test); in `admin.blade.php` the Vite entry is `pages/{component}.tsx` or `…/index.tsx`; a page's local types/helpers go in ITS folder (a `type CityOption` used by the form is exported from `form.tsx`, not from the page); an apostrophe in a comment broke an early regex splitter — prettier keeps a top-level function's closing `}` alone at column 0, which is what the generator relies on.

