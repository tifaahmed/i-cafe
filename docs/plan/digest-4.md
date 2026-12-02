# Digest 4 — source-extra/*.md + ACTIVITY-BOARD + DASHBOARD-SEARCH + GLOBAL-CLAUDE

Stack mapping used throughout: Next.js 16 App Router, React 19, better-sqlite3 (`data/icafe.db`), entities `src/lib/entities.ts`, CRUD `src/lib/crud.ts`, admin under `src/app/(admin)/ibusinessc`. "Inertia / Laravel / Payload / Spatie / StructureTest" parts are translated to Next route handlers, server components, SQLite tables, and Vitest/Playwright (or node test) checks. Applicability is taken from README.md (its 2026-12-01 update says 23, 62, 63, 25, excel-export, table-counters, table-info, filter-box-per-column, filter-reveals-hidden-column were requested and implemented/owned; impersonation also requested, ADMIN-RULES §21).

---

## source-extra/08-every-tab-step-and-popup-on-the.md
- **Applies?** adapt (README lists it as "extra", reviewed 2026-12-01; keep for dashboard tabs/popups; public multi-step forms only if iCafe has any, e.g. checkout).
- **Concrete requirements**
  1. A multi-step form's current step is `?step=2`; first step = no parameter.
  2. Opening a `?step=N` link opens that step only if all earlier steps are complete; otherwise the first incomplete step. Done in ONE shared multi-step code path, so a new multi-step form needs nothing.
  3. An open popup is `?popup=<name>` (e.g. `welcome|contact`); each popup is registered in one `POPUPS` map and restored on load.
  4. Exception: a "result" popup (e.g. "message sent") is never re-opened from a link.
  5. Tabs and filters follow the URL rule too (`?tab=`, filters).
  6. Never keep tab/step/popup state only in DOM or React state.
- **How it maps to iCafe** — A small client hook `useUrlState('tab'|'step'|'popup')` over `useSearchParams`/`router.replace` (shallow, no scroll). One `POPUPS` registry file in admin + public (checkout steps). Result popups excluded via flag. Admin quick-view/export popups use `?popup=` (the Excel popup uses `#export-excel` per its own rule: pick one convention — hash for dashboard popups per excel rule, `?popup=` for public site — and document it).
- **Acceptance test**
  1. Open `…?tab=2` on a record: the second tab is active after a hard reload.
  2. Open `?step=3` on checkout with step 1 incomplete: lands on step 1.
  3. Open a popup, reload: still open; open a "sent" popup link: not re-opened.
  4. Grep: no tab/step/popup `useState` without URL sync.

## source-extra/23-switching-the-dashboard-language-never-empties-a.md
- **Applies?** apply (README update: owner asked, implemented). Translate the Inertia details.
- **Concrete requirements**
  1. Switching ar ↔ en NEVER empties any cache and never shows "N cached pages were deleted".
  2. Page cache is language-aware: Arabic and English copies of a page live side by side (key = URL + locale; Laravel used `X-Admin-Locale` header).
  3. Browser copy of a table (IndexedDB) is per language: scope key = `userId + model + locale`; its date strings are written in that language.
  4. A delete/restore reaches every language's copy; a saved record refreshes the current language's copy and clears the others.
  5. The language in force comes from ONE module (`lib/locale.ts` `getLocale()`, kept current on every navigation); never read it from DOM elsewhere.
  6. `LocaleSwitcher` does NOT flush; only a write (by model tag), logout, and auth/settings changes flush.
  7. Any NEW cache of language-dependent data (stored list, memo of translated text) includes `getLocale()` in its key.
  8. Automated test: "a language switch flushes no cache".
- **How it maps to iCafe** — Locale is a cookie/URL segment in Next; build `src/lib/admin/locale.ts`. Client table store keys include locale. Next router cache: use locale in route or `Vary`; avoid `router.refresh()`/`revalidatePath` on switch. Server-side `unstable_cache`/fetch tags must include locale.
- **Acceptance test**
  1. Open page ar, switch to en, back to ar: no network request for ar copy, no "deleted" toast.
  2. IndexedDB shows separate scopes per locale.
  3. Edit a record in en: the ar copy is cleared/refreshed; list in ar shows new data.
  4. Unit test asserting `switchLocale()` never calls the flush function.

## source-extra/25-the-quick-view-popup-of-every-table.md
- **Applies?** apply (README update: implemented).
- **Concrete requirements**
  1. Popup opens from the first (`#`) cell of every list AND trash row.
  2. It repeats the SAME buttons as the row's actions cell: View/Edit/Delete on a list; Restore/Delete forever on trash.
  3. Buttons appear twice: under the title (header) and at the bottom (footer).
  4. Row builds the buttons ONCE (one `actions` node) and passes the same node to the popup and the actions cell.
  5. Same permission checks and same delete choice dialog.
  6. Applies to every existing and every NEW table; test fails if a list/trash page's quick view has no `actions`.
- **How it maps to iCafe** — Shared `<QuickView actions={…}>` and `<DataTable>` row renderer in the admin components; entity registry drives it so a new entity in `entities.ts` gets it free. Permission gate = existing access functions.
- **Acceptance test**
  1. Click `#` on a row: popup shows identical buttons in header and footer.
  2. Trash row popup shows Restore + Delete forever only.
  3. User without delete permission: no Delete in row nor popup.
  4. Structural test iterates all entities' list pages for `actions` prop.

## source-extra/62-17-cache-notifications-always-visible.md
- **Applies?** adapt (README update: owner asked, implemented). The "Inertia prefetch cache" concept maps to Next router/segment cache and the IndexedDB table copy.
- **Concrete requirements**
  1. Every page load announces its source via toast: "Loaded from the cache — no server call" or "Loaded fresh from the server" (with the path).
  2. `<CacheToasts />` mounted ONCE in the admin shell layout; never a second one.
  3. Cache = tab memory prefetch cache (1 h); a page is cached after hover/press of its link; full reload, typed URL, login redirect, never-hovered page = fresh.
  4. The fresh toast shows once per full load, never again on in-app navigations.
  5. Cache events watched from app start (`startCacheLog()`), not from a layout `useEffect` (layout remounts per navigation). Never send a notice from a layout/page `useEffect`.
  6. Every submit that clears cache toasts "N related cached pages were deleted" with page paths (model-tagged pages + dashboard; all for auth/settings; NOT for language switch).
  7. All flushing goes through one `flushPages(tags | 'all')` in `lib/cache-log.ts` with the registry of cached pages; no other direct router flush call anywhere (test enforces; also enforces `<CacheToasts>` in layout).
  8. Strings in both `lang` files.
- **How it maps to iCafe** — In App Router, "from cache" = client router cache hit (prefetched `<Link>`) or IndexedDB copy; implement a client `cacheLog` singleton hooked into a custom wrapper around `<Link>` prefetch/`router.push` and the table store. `flushPages` wraps `router.refresh()` + store invalidation + `revalidateTag` calls via server actions. Mount `<CacheToasts/>` in `(admin)/ibusinessc/layout.tsx`. Per Next 16 docs (see AGENTS.md) verify cache semantics before writing.
- **Acceptance test**
  1. Hard reload: one "fresh" toast with path; navigating in-app adds none.
  2. Hover a link then click: "from cache" toast.
  3. Save a record: toast "N related cached pages were deleted" lists paths; language switch: none.
  4. Grep test: only `cache-log.ts` calls the flush/refresh primitives; exactly one `<CacheToasts` in repo.

## source-extra/63-19-table-data-cache-preload-in-the.md
- **Applies?** apply (README update: owner asked, implemented). Largest rule; translate to Next + SQLite.
- **Concrete requirements**
  1. Every dashboard table loads its whole data (rows + related data + images) in the background in small batches (one request at a time) once the page is opened/scrolled.
  2. After it finishes, filters, search, pagination and sorting use the downloaded copy, not the server.
  3. "Cache" = browser only (IndexedDB/localStorage/browser image cache); never a server cache.
  4. Copy expires after 1 day (restart process); wiped on logout and on role/permission change.
  5. Writes go to server; after create/update only THAT record is fetched and merged (delete removes it); never re-download everything.
  6. Permission `{models}.list` guards the batch endpoint; plus own permission `{models}.sync` (given to viewer/editor/admin like list).
  7. Endpoint `GET /admin/{models}/sync?after=&limit=`: batches of 200, cap 500, `after` cursor, each row = list resource + `created_day`.
  8. `table-store` (IndexedDB, 1-day expiry, keyed per user + permissions + row shape + locale); `useLocalTable` + provider: first server page → background download on first scroll or 4 s, one batch at a time, 700 ms pause, only while tab visible, resumable.
  9. Local filter/search/sort/pagination via `table-query` module giving same results as server `ListFilters`/`ListSearch`.
  10. `table-images` warms image cache 3 at a time.
  11. `useSyncRecord(model,row)` on show/edit pages merges the one saved record; form hook removes a deleted one; logout wipes all copies.
  12. `<TableSyncStatus>` shows progress + "Refresh data" button. Until download finishes the list works from the server as before. Changes by other users appear after 1-day expiry or Refresh.
  13. Show/edit open instantly from the local row (instant visit): target page renders immediately with the row while real request runs, then replaces props. Instant props must include the shared props (auth, permissions, translations, flash); show/edit pages tolerate missing extra props (`pageSlugs = []`); on server data arrival old values update and, if user has not touched the form, inputs too — never overwrite typed input; server remains authority.
  14. "Save and stay" button on create AND update in the sticky bar: posts with `?stay=1`; update returns to same edit page, create opens the new record's edit page; same validation/permission/audit/idempotency; after stay-save forget chosen upload.
  15. SEO tab only for tables the user asked SEO for (but see GLOBAL rule §21 and page-tables-have-seo-tab: page tables always get it): optional `seo_title`+`seo_description` in ar+en, title 25–65 / description 70–160 (config), live char counter, red count badge on tab when a field has an error; SEO image for models with a main image.
  16. SEO image: left empty = a SEPARATE COPY of the main image (never same path/shared file); uploaded SEO image wins; record remembers source (`seo_cover`); when main image changes later SEO image is never changed on its own — tab prompts "Use the new main image for SEO too?" with "Use the new main image for SEO" (copies again) / "Keep the current SEO image" (stops asking), applied on save.
  17. Stored-file URLs are root-relative (`/storage/…` or `/uploads/…`), never built from an app-URL env, so images load on whatever host:port serves the page; absolute URL only where needed (emails, CDN).
  18. A table with more than `MAX_LOCAL_ROWS = 30,000` is NOT downloaded; works server-side (search/filters/sort/pages); features needing the local copy (per-column boxes, counter filtering) not offered; Excel export reads `/sync` batches when pressed.
  19. Tests: every table downloads itself and works from the copy; show/edit open instantly from the local record; create/update have save-and-stay; forms have SEO tab.
- **How it maps to iCafe** — Build `GET /api/admin/[entity]/sync?after=&limit=` route handlers reading SQLite via `crud.ts` (`WHERE id > ? ORDER BY id LIMIT ?`; trash/updated rows need a tombstone/`updated_at` strategy so deletes sync — decide: keep soft-delete rows in sync with `deleted_at`). Client modules `table-store.ts` (IndexedDB via idb), `use-local-table.tsx`, `table-query.ts` (mirror of server filter logic — one shared TS module imported by both server and client to avoid drift). "Instant visit" = pass row via `router`/React state to the edit page then revalidate (or intercepting route). Files stored as `/uploads/...` relative. SEO copy-of-main-image uses `fs.copyFile` + `seo_cover` column. Save-and-stay = `?stay=1` in the server action redirect.
- **Acceptance test**
  1. Open a 500-row table: network shows sequential 200-row batches with ~700 ms gaps, none while tab hidden; afterwards search/sort/filter issue zero requests.
  2. Edit one record: exactly one single-record fetch; copy merged; logout empties IndexedDB.
  3. Throttle server 4 s: Edit page visible in <500 ms with the row.
  4. Save and stay on create lands on new record's edit; SEO image copy exists as a distinct file; changing cover shows the prompt.
  5. A table over 30,000 rows is never downloaded and hides per-column boxes.

## source-extra/collapsed-rows-with-titles.md
- **Applies?** apply (not in README lists explicitly; ADMIN-RULES §repeated-list covers 21 — confirm; it is a Payload-array rule that maps directly).
- **Concrete requirements**
  1. Every list of repeated rows in a form (sub-services, benefits, steps, FAQ, menu links…) opens with ALL rows CLOSED.
  2. Closed line shows `<number>. <row title>`: the first filled of title / name / question / label / text, in the screen language (Arabic screen → Arabic value; empty → other language), else `#<number>`. Never bare "Item 1" for a titled row.
  3. A row just added opens so the user can type; list may offer "open all / close all".
  4. ONE shared helper gives every list field these settings and ONE row-title component; no per-field manual setting.
  5. Applies to collections, globals, nested lists inside a row, create AND edit pages.
- **How it maps to iCafe** — One `<RepeaterField>` component (collapsible rows, `titleKeys` config in field definition from `entities.ts`), used by every array/JSON-list field; default `collapsed`. Row-title helper `rowTitle(row, locale, n)`.
- **Acceptance test**
  1. Record with 10 rows opens short, all closed, titles visible (ar and en).
  2. Row with empty title shows `#n`.
  3. Add row → that row open; nested list also closed; phone width OK.
  4. Grep: no array field rendered outside the shared component.

## source-extra/dashboard-first-page.md
- **Applies?** apply (README: adapt "أول صفحة اختصارات").
- **Concrete requirements**
  1. First page `/…/dashboard` shows `<QuickAccess items sections />`: one card per SIDEBAR section with a button to each page the person may open.
  2. First 8 shown + "Show all (n)".
  3. Built from the SAME nav config the sidebar uses (exported once) so a new page/section appears by itself; a section with nothing openable is hidden.
  4. Then the two presentation buttons (`<DashboardGuides>`) at the end.
  5. NO visitor counts, charts or stat tiles on the first page; numbers about use live on a separate Visits page (tables opened most, tables with changes, "keep an eye on" tiles with `?period=7|30|90`, public visitors `?days=&unique=`).
  6. Order on first page (with search rule): content search, places search, shortcut cards, guides buttons last.
- **How it maps to iCafe** — Export `navGroups` from sidebar module; `QuickAccess` server/client component filters by permission. Visits page = optional (README treats tracking as extra); activity page covers "what happens".
- **Acceptance test**
  1. Add a nav item: card button appears with no other edit.
  2. User with few permissions sees only their buttons; empty sections hidden.
  3. A section with >8 items shows "Show all (n)".
  4. No chart/stat on first page.

## source-extra/dashboard-form-clarity.md
- **Applies?** apply.
- **Concrete requirements**
  1. Form fields grid uses `grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))`, never `auto-fill`; fields grow when the side column closes or screen widens.
  2. A bilingual ar/en pair always splits the full width 50/50.
  3. A field that changes nothing on the site is NOT shown (hidden from form, data stays and is still submitted with the form) — no greyed read-only box with warning. Removing the data itself requires a verified backup + migration first.
  4. A tab whose fields are not obvious explains itself: per field that matters, one short paragraph (where it shows, what changes) with ONE concrete example, and what happens when empty.
  5. A list of pages/records is chosen by names (ticks, grouped, with search), never raw paths. Before writing help, verify in code what the field really does.
  6. Done = tab opened in browser both languages; every visible field has a nameable effect; closing side column widens fields.
- **How it maps to iCafe** — CSS in the admin form grid class; audit each entity's fields in `entities.ts` for dead fields (flag `hidden: true` in config, kept in payload); add `help: {ar,en,example}` to field definitions; reusable `PagePicker`/record picker with search.
- **Acceptance test**
  1. Collapse sidebar: measured field widths increase.
  2. Each visible field in sampled entities has a documented effect (checklist).
  3. Page-picker field shows names with search, not paths.
  4. Bilingual pair each 50%.

## source-extra/dashboard-guides.md
- **Applies?** adapt (README put it in "not apply" as platform-specific, then the 2026-12-01 review read it fully; first-page rule still lists `<DashboardGuides>`). Decision needed: build lightweight version or defer; flag to owner.
- **Concrete requirements**
  1. LAST block of first page: TWO buttons — "the dashboard and how to work in it" and "the public site and what it is for".
  2. Each loads slides only when pressed; ONE shared viewer `GuideDeck`: full-screen popup with icon + title + bullets (+ chip per table opening it), previous/next, arrow keys (follow reading direction), dots, "Slide n of N" counter, Arabic/English switch.
  3. Content is DATA: a config holds per door: name, sidebar groups (icon, ar/en titles, short "about", tables), and per guide the written `before`/`after` slides (ar+en, same bullet count in both).
  4. Slides built from data: a slide per sidebar section listing its tables each explained from the table-info config; public pages from the public-URLs config — new table/page appears by itself.
  5. Served as JSON `GET /…/guides/{door}/{kind}` with permission `guides.show` (every staff role).
  6. A NEW sidebar page must be listed in its group in the config (test fails otherwise); a new dashboard = its own door.
  7. When a rule changes how the dashboard works, update the matching slide in the same session.
- **How it maps to iCafe** — `src/lib/guides.ts` data + builder using `entities.ts` + table-info; `GET /api/admin/guides/[kind]`; one `GuideDeck` client component. One door (admin).
- **Acceptance test**
  1. Buttons exist at the end of first page; slides fetched only on click.
  2. Keyboard arrows follow RTL/LTR; counter and dots work; language switch works.
  3. Adding a sidebar item without a guide entry fails the test.
  4. ar/en bullet counts equal.

## source-extra/dashboard-reset-button.md
- **Applies?** apply (GLOBAL §19).
- **Concrete requirements**
  1. Header icon, top admin only, with a confirmation dialog listing the steps (and saying unsaved edits are lost, server data untouched).
  2. Steps in order: clear browser storage for the site (IndexedDB table copies, localStorage, sessionStorage, Cache API, service workers, cookies) → sign out (clears httpOnly session cookie) → restart server when it can → open the sign-in; every table then downloads fresh.
  3. Restart is development only: dev command is a small supervisor restarting the server when the button writes a request file; in production the dialog says restart is unavailable and nothing restarts.
  4. Action written to the activity log; same-origin only.
- **How it maps to iCafe** — `POST /api/admin/reset` (super-admin check, same-origin check, writes audit row, writes `.dev-restart` file if `NODE_ENV=development`, clears session cookie). Dev script `scripts/dev-supervisor.mjs` watching the file and respawning `next dev`; update `package.json` dev script. Client clears IndexedDB (`indexedDB.databases()`), storages, caches, SW unregister, non-httpOnly cookies, then redirects to login.
- **Acceptance test**
  1. Non-top-admin sees no button; top admin sees confirm dialog listing steps.
  2. After confirm: IndexedDB empty, session gone, login page, dev server restarted (new PID).
  3. In production build: dialog states unavailable, no restart.
  4. Audit log has a "reset" row; cross-origin POST rejected.

## source-extra/everything-editable-from-dashboard.md
- **Applies?** apply (GLOBAL).
- **Concrete requirements**
  1. Anything repeating/changing on the site (services, industries, portfolio, steps, clients, blog, FAQs, team…) is addable, removable, hideable, orderable from the dashboard; if not, build without being asked.
  2. Prefer a NEW TABLE over a JSON section: unique slug, publish switch, order, trash, versions, `<name>.*` permissions, safe delete listing usages, sidebar entry, search, page pickers.
  3. Steps: backup → additive migration → additive seed from existing files (never overwrite) → wire the build to the table (files stay fallback) → data check.
  4. At the start of a new project, list everything that repeats and say which has a table and which does not.
- **How it maps to iCafe** — Inventory iCafe public site (menu categories/products, banners, hero, branches, hours, FAQs, testimonials, footer links, contact channels…); each missing one = new entity in `entities.ts` + `CREATE TABLE IF NOT EXISTS` migration + idempotent seed (`INSERT OR IGNORE`) + backup of `data/icafe.db` first (copy + verify).
- **Acceptance test**
  1. Written inventory doc: every repeating thing → table or gap.
  2. For each: add/hide/reorder/delete from dashboard reflects on site.
  3. DB backup file exists and integrity-checked before migration; re-running seed changes nothing.
  4. Delete of used item shows usages.

## source-extra/excel-export.md
- **Applies?** apply (README update: implemented).
- **Concrete requirements**
  1. ONE `<ExportExcelButton filters />` drawn by the shared FilterBar above filters; a page writes nothing; a non-local-table list is converted, never hand-written export.
  2. Built in the browser from the table's own rows via `controller.exportRows()`: all rows kept by current name search, created dates, filters, ranges, per-column boxes, counter; all pages; current sort; same `select()` as the table; if browser copy incomplete reads `/sync` batches. No new server route (a server export would need same filters + own `{models}.export` permission).
  3. Popup (`#export-excel`, shared Dialog look) before download: language choice as button row (<4 options) العربية / English / Arabic and English (remembered); every column as tick box, all ticked, "Select all / Select none", unticked remembered per table; list of filters to be written; Cancel + Download.
  4. Workbook (`lib/excel-export.ts`, `exceljs` loaded only on press): title block — table name (22 pt bold), exported-on date + 12-hour AM/PM time, day name, row count, every applied filter as "name: value" (name search, created from/to, each filter by label+option, ranges, per-column boxes, counter) or "No filters — all records".
  5. Header 14 pt bold white on dark fill, centred, wrapped; rows 13 pt, each value in own bordered wrapped cell, light zebra; each column as wide as content (16–60); frozen header; auto-filter; Arabic-only files RTL sheets.
  6. Both languages: each translated column written twice; coloured band above header: "العربية" (gold) / "English" (navy) / "Same in both" (grey); header text in that column's language.
  7. Dates via the row's date formatter, never `toISOString`; booleans Yes/No / نعم/لا; arrays joined; never `[object Object]`.
  8. New strings in both lang files; widget in the raw-control allow-list test.
- **How it maps to iCafe** — `exceljs` dynamic `import()`; `src/lib/excel-export.ts`; component in FilterBar; `exportRows` in the local-table hook; dates via shared date helper.
- **Acceptance test**
  1. Apply filters, export both languages: filter names/values in title block, bands coloured, columns doubled.
  2. Untick a column: absent in file and remembered next time.
  3. Open in Excel: widths 16–60, frozen header, no `[object Object]`.
  4. Network: `exceljs` chunk loads only on press; no extra server route.

## source-extra/filter-box-per-column.md
- **Applies?** apply (README update: implemented).
- **Concrete requirements**
  1. Boxes drawn by `FilterBar` (`useColumnBoxes`/`ColumnBoxes`) from columns reported by `DataTable` (each sortable header + label published to `column-reveal`); a page writes nothing; removing a column's header removes its box.
  2. Box keeps rows whose cell CONTAINS text, case/diacritics-insensitive, in both languages of a bilingual column (`name_ar` ↔ `name_en`); works on dates and yes/no too.
  3. Value in URL `?col[name_ar]=…`, counted in active-filters badge, removable chip when bar collapsed, cleared by "Clear all"; a column typed into while hidden is pinned visible.
  4. A column that already has its own control (name search, column filter, range, created dates) gets no second box.
  5. NO filter input inside the table (no header row of inputs).
  6. Only for tables working from browser copy (`controller.local`). Query model `cols` in `table-query` (`matchesCols`).
  7. (Combined with table-number-filters rule: no box on number columns.)
- **How it maps to iCafe** — Components in shared table library; URL parsing via `searchParams` with bracket syntax (use a small parser since Next does not decode `col[x]` nested).
- **Acceptance test**
  1. Type in a column box: rows narrow, URL has `?col[...]`, chip appears when bar collapsed.
  2. Bilingual column matches ar and en text; diacritics ignored.
  3. No inputs in table header; no duplicate box for name-searched column.
  4. Clear all resets.

## source-extra/filter-reveals-hidden-column.md
- **Applies?** apply (README update: implemented).
- **Concrete requirements**
  1. Peek: hover/focus/touch of a filter input whose column is hidden via "Columns" menu SHOWS that column while pointer/focus stays (tinted background + note "Hidden column — shown while you point at its filter" atop table), hides again on leave; nothing saved.
  2. Pinned: once a filter on a hidden column is APPLIED (select, range, name search, created dates) the column stays visible with a small "Keep visible" button in its header making it permanently visible (re-ticked in "Columns"); removing the filter hides it again.
  3. Off-screen: column visible but outside horizontal scroll box → table scrolls sideways (not page) until fully in view BEFORE red outline is drawn.
  4. One store `column-reveal` (peek/pinned keys + `revealHorizontally`), `column-highlight` (hover/focus → peek + outline), FilterBar publishes applied filters' columns as pinned, DataTable subscribes, un-hides, portals button into header. New filter types go through `columnHighlightProps`. Cards view has no columns, only the note shows.
  5. Eye button next to EVERY filter label (name search, created dates, every fuzzy select, range, column box): small "Show this column in the table" button, only when that filter's column is hidden; permanent show. One shared `FilterLabel`/`ShowColumnButton` fed by `revealStore.hidden` + `showColumn`. Test enforces eye button for every filter kind.
- **How it maps to iCafe** — Tiny external store (zustand or `useSyncExternalStore`) in `lib/column-reveal.ts`; `scrollIntoView({inline:'nearest'})` on the table scroller.
- **Acceptance test**
  1. Hide a column, hover its filter: column appears, leaves: hides.
  2. Apply filter on hidden column: column pinned with "Keep visible"; click → ticked in Columns.
  3. Filter on off-screen column: scroller moves before outline.
  4. Eye button appears only for hidden columns, on all filter types.

## source-extra/filters-must-work.md
- **Applies?** apply (README: adapt).
- **Concrete requirements**
  1. One component per filter type, never per page: name search, created dates, "Add filter" `FuzzySelect`, range min/max, date input only in `filter-bar` (+ `fields/`); page uses `<FilterBar filters total />`, never its own `<select>`/`<input>`/chip for filtering.
  2. Every option is plain readable text in both languages (current language big, other small); never `[object Object]`, raw JSON `{"ar":…}`, id, `null`, empty chip. `{ar,en}` values converted to Arabic main + English alt by both browser (`text()`/`otherText()`) and server (`optionsFor`); never `String(value)` on a cell.
  3. A relation filter's `column` points at something the resource really returns as text (e.g. `city_name_ar`) or at `{ar,en}`; verify what the resource sends first.
  4. Verification every time a table/filter changes: open every filter's dropdown in ar and en, server mode and local mode, read options and applied chip, pick one and see rows and count match. Contract test over all tables fails on non-text option, `[object`, raw JSON. Bug fixes in the shared component, then recheck all tables.
- **How it maps to iCafe** — Shared `FilterBar`; `optionsFor(entity, col)` in `crud.ts`; contract test iterating `entities.ts`.
- **Acceptance test**
  1. Contract test passes for all entities (no `[object`, no JSON).
  2. Manual: every dropdown readable in ar/en, local and server modes.
  3. Picking an option narrows rows and count matches.
  4. Grep: no `<select`/filter `<input` outside filter-bar.

## source-extra/hide-without-delete-and-contact-channels.md
- **Applies?** apply (GLOBAL §24).
- **Concrete requirements**
  1. Every table has a "Shown / Published" switch; every row inside a list (array fields and rich-text lists) has "Hidden from the site (not deleted)" switch (`hidden: true`); hidden row stays in dashboard, dimmed with "hidden" word, site build leaves it out. The last row of a list can be hidden too.
  2. Contact channels = a TABLE: phones (E.164), e-mails, WhatsApp numbers, social buttons (platform + full https link), places; any number of each; ordered; each hideable. First of each kind is the "main" used by forms, header, WhatsApp links.
  3. A place with latitude AND longitude shows its own map on contact page (lazy iframe, one per place, plus "Open in maps" link); a place without coordinates shows only address. CSP allows only the map provider for frames.
  4. Any other item list (branches, accounts, numbers…) follows same shape: table with any number of rows + hide-without-delete.
- **How it maps to iCafe** — `contact_channels` entity (kind enum, value, label ar/en, lat, lng, sort, hidden, published); repeater row `hidden` flag; public queries filter `hidden=0`. Next `next.config` headers CSP `frame-src` for maps provider. E.164 validator shared. Branches table also.
- **Acceptance test**
  1. Hide a list row: dimmed in dashboard, absent on site; unhide restores.
  2. Two phones + two emails + two places with GPS → two maps; place without GPS none.
  3. First channel per kind used in header/WhatsApp link; reorder changes "main".
  4. CSP header lists only the map host.

## source-extra/images-auto-fit.md
- **Applies?** apply (owner rule 2026-12-01; not in README lists explicitly).
- **Concrete requirements**
  1. Any raster upload stored as WebP, max 1920 px, plus smaller widths 480/960/1600 used with `srcset`; metadata dropped; SVG and non-picture files refused.
  2. A picture is ALWAYS kept in several sizes, never one (owner decision 2026-12-02).
  3. ONE shared component renders any library picture: `src` (biggest), `srcset` with all widths, `sizes` (default `100vw`; real width otherwise), real `width`/`height` (no layout shift), `alt`/`title` in page language, `loading="lazy"` unless first picture (`priority`: `fetchpriority="high"`, never lazy). Never a hand-written `<img>` for library pictures; page with picture lacking `srcset` is a bug.
  4. Done = upload big JPG → files exist in every size, HTML has `srcset` with all widths, phone-width load fetches the small one.
- **How it maps to iCafe** — Upload route handler uses `sharp` (resize/webp/strip metadata, magic-byte sniff to refuse SVG/non-images); store variants under `/uploads/<id>-480.webp` etc.; DB records widths + w/h; `<MediaImage>` component (do NOT rely only on next/image optimizer, or configure it consistently). Backfill existing images additively (keep originals).
- **Acceptance test**
  1. Upload 4000px JPG: 4 WebP files (480/960/1600/1920), original not served.
  2. SVG/exe renamed .jpg refused.
  3. Rendered HTML `<img>` has srcset 4 widths, width/height, lazy except priority.
  4. Network at 390px viewport loads the 480 file.

## source-extra/impersonation.md
- **Applies?** adapt (README "not apply" then 2026-12-01 note: implemented at owner request, ADMIN-RULES §21). Translate Laravel session logic; multi-door parts are N/A (iCafe has one door) unless iCafe has staff/customer roles.
- **Concrete requirements**
  1. `<ActAsButton user />` on EVERY place that shows a person (users list row incl. quick view, user page, activity board); shown only to holder of `impersonation.start`, never on oneself, blocked account, or super-admin; every table of people-records gets it.
  2. `POST /impersonation/{user}` signs admin in AS the person on same session, keeps real admin id in `session('impersonator_id')`; permissions/screens exactly the person's. Refusal rules: holds `impersonation.start`; not oneself; not blocked; not super-admin; never a person holding a permission the admin lacks.
  3. Banner on every dashboard page (and any other layout): "You are acting as X. Everything you do is recorded as theirs, with your name beside it", **Back to my account** (stop) and **Switch to another person** (searchable list loaded on demand from `GET /impersonation/people`, only people allowed). New shell must mount banner. Stop/people list need no permission of the signed-in user.
  4. Audit rows store `impersonator_id` next to `user_id` and `door`; History shows "By X — done by Y acting as them"; start/end audited as `impersonation_started` / `impersonation_ended` on the person's record under the admin.
  5. While acting: person's own password, email/profile, two-factor settings are closed (guard); two-factor requirement of person does not lock admin out; observer (read-only) mode ended when acting starts.
  6. Permission gate `impersonation.start` admin-only.
  7. Door activity board (`/door-activity`, admin-only): cards per door with actions/people/last activity 7/30/90 days, feed of latest 60, people per console with Act-as; only meaningful with multiple doors.
  8. Accounts list: real passwords hashed and NEVER shown/exported; review accounts only on local-only page.
  9. Tests for allowed AND forbidden cases; strings in both languages; popups with hash.
- **How it maps to iCafe** — Session cookie payload (iron-session/JWT) gets `impersonatorId`; helper `Impersonation.refusal()`; audit table gets `impersonator_id` column (additive migration); banner in admin layout; guard in profile/password/2FA route handlers. Door board: skip unless multiple consoles (customer accounts exist: phone login — decide if "customers" are impersonable; recommend admin→staff only, customers excluded or read-only).
- **Acceptance test**
  1. Act as editor: sidebar/permissions equal editor's; banner shows; Back returns to admin without login.
  2. Edit a record while acting: audit row has `user_id`=editor, `impersonator_id`=admin; History text correct.
  3. Cannot act as self/super-admin/blocked/person with more perms; password change blocked while acting.
  4. Switch to another person without signing out.

## source-extra/no-seo-filters.md
- **Applies?** apply.
- **Concrete requirements**
  1. Columns `seo_*` and `meta_*` get NO fuzzy filter, range, per-column box, counter, `?col[…]`, or `?stat=` value in any table, present or future.
  2. Enforced in ONE place per side: server `ListFilters` `isSeoColumn()` drops such definitions/ranges and counters skip them; browser `isSeoColumn()` in `table-query` ignores them in column boxes and parsing.
  3. SEO columns stay visible and sortable in table and editable in form's SEO tab.
  4. A controller writing `'column' => 'seo_…'` is silently ignored.
  5. Test `NoSeoFiltersTest`.
- **How it maps to iCafe** — One shared `isSeoColumn(name)` (`/^(seo|meta)_/`) module imported by server filter builder, counters, and client query. Test iterates entities.
- **Acceptance test**
  1. No filter/box/counter UI for any `seo_*` column across all tables.
  2. `?col[seo_title]=x` and `?stat=seo…` ignored.
  3. SEO columns still sortable.

## source-extra/one-trash-in-sidebar.md
- **Applies?** apply (GLOBAL).
- **Concrete requirements**
  1. Sidebar has NO per-table trash entries; ONE "Trash" entry opening a page listing everything deleted project-wide.
  2. That page: only tables the person may trash/restore; newest first; filter by table (buttons with counts); search by name; **Restore**; link to the table's own trash. Failure reading one table says so, never shows an empty list.
  3. Each table keeps its own trash inside its page ("Trash" button); permanent delete stays there with dialog showing what points at the record.
  4. A new table with trash joins the combined page by itself (read from table registry); no sidebar line.
- **How it maps to iCafe** — `/ibusinessc/trash` page iterating `entities.ts` entities with `softDelete`; per-entity query `WHERE deleted_at IS NOT NULL`; restore via `crud.ts`. Remove any per-table trash links from the nav config.
- **Acceptance test**
  1. Sidebar has exactly one trash link.
  2. Deleted records from 2 tables appear, filter buttons with counts, search works, restore returns record to its table.
  3. New entity with soft delete appears with no nav edit.
  4. Simulate one table error → visible error message, not empty.

## source-extra/page-tables-have-seo-tab.md
- **Applies?** apply (GLOBAL §21).
- **Concrete requirements**
  1. Table where each record is a public page has an SEO tab: "Fill with AI" button, optional search title (max 58) and search description (70–160) in both languages.
  2. Limits checked on save (shared page hooks); build rejects out-of-limit.
  3. The visible summary under the page title is a separate field; description never silently borrowed from it in the form (site may fall back only when description empty).
  4. Before delivering a page table: open a record, find the tab, save with it.
  Note: conflicts with the 63 rule's "title 25–65"; GLOBAL/this rule (≤58, 70–160) is newer (2026-12-02) — use these.
- **How it maps to iCafe** — Product/category/page entities with public URLs get `seo_title_ar/en`, `seo_description_ar/en` columns; shared `SeoTab` with counters + AI fill endpoint (uses existing AI key if configured; else button disabled with note); validation in `crud.ts` beforeSave; build/sitemap check.
- **Acceptance test**
  1. Open a product record: SEO tab present with AI button.
  2. Title of 59 chars or description 69/161 rejected on save in both languages.
  3. Empty description: form keeps empty (no copy of summary).

## source-extra/public-forms-intake.md
- **Applies?** adapt (README "not apply" platform-specific; owner cancelled emails/notifications 2026-12-01). Keep only: single intake endpoint, honeypot, rate limits, idempotency, registry; drop emails/bell/ site-patching parts. Check whether iCafe has public forms (contact, orders).
- **Concrete requirements**
  1. ONE endpoint `POST /api/v1/intake[/{sub}]` for every public form; body `{form, page, lang, fields, consent, utm, website}`; answer `{reference, channels}` (201); errors `422 {error:{details:[{field:"fields.email", message, i18n:{ar,en}}]}}`.
  2. ONE leads table `intake_submissions` (reference `RP-XXXX-XXXX`, form kind, main contact columns, payload JSON, status new → read → answered); never a table per form.
  3. ONE registry (`forms`: kind → icon, accent colour, ar/en title; `subs`); a new form kind = one entry; unknown kind refused 422; test fails if the site ships a kind the registry lacks.
  4. Anti-spam: hidden `website` honeypot (filled = answered as success, nothing saved/sent), rate limit 6/minute AND 40/day per IP, `Idempotency-Key` (double press returns first reference, saves once); IP stored only as salted hash.
  5. On submit: audit line, bell notice, visitor confirmation email, admin alert email (emails/bell: CANCELLED for iCafe by owner decision — do not build unless re-requested).
  6. Live switch via env + never rewrite other bytes of served page (CSP inline hash) — Laravel static-export specific; N/A.
- **How it maps to iCafe** — Route handler `src/app/api/v1/intake/route.ts`, SQLite tables `intake_submissions` + `rate_limit` (or in-memory LRU), `Idempotency-Key` table; dashboard entity "Site form messages". Customer order checkout may already have its own flow; keep separate.
- **Acceptance test**
  1. Valid post → 201 with reference; repeat with same key → same reference, one row.
  2. Honeypot filled → 201, no row.
  3. 7th request in a minute → 429.
  4. Unknown kind → 422 with ar/en messages.

## source-extra/record-every-idea.md
- **Applies?** apply (README: adapt).
- **Concrete requirements**
  1. Every design/operation idea the owner states is recorded in the SAME session as a rule in all four places: (a) `**IMPORTANT — …**` block in project `CLAUDE.md` with owner's decision and reason; (b) full text in `docs/claude-rules/{name}.md`; (c) in `DESIGN-IDEAS.md` (kit) and, if it changes how the dashboard works, in matching guide slide; (d) re-run portable-kit build script at session end.
  2. Never skip, never ask whether to record.
- **How it maps to iCafe** — Process rule. iCafe has `docs/claude-rules-admin/`; create `CLAUDE.md` block + `docs/claude-rules/` entry per new idea; portable-kit script does not exist (note: adapt to whichever index file exists, e.g. `docs/DESIGN-IDEAS.md`).
- **Acceptance test**
  1. Each owner idea in the session produces CLAUDE.md block + docs file + ideas-list entry.
  2. Guide slide updated when dashboard behaviour changes.

## source-extra/record-see-on-site-button.md
- **Applies?** apply (GLOBAL §20; README: adapt).
- **Concrete requirements**
  1. Rows, read-only view page and edit page of every record show one or more "On the site: <page>" buttons opening the public page showing that content in the screen's language.
  2. Record with own page → that page; card/list item → page that shows it (project → "Our work" + home, step → "How we work", text section → its page).
  3. ONE registry maps table → pages (`site-links`); a new table is not finished until it has its line; tables that never show on site (users, roles, logs) have no button.
- **How it maps to iCafe** — `src/lib/site-links.ts`: `entity → [{labelAr,labelEn,href(row,locale)}]`; `<OnSiteButtons entity row/>` in row actions, view, edit. Test iterating entities: each has an entry or explicit `none`.
- **Acceptance test**
  1. Open product: button goes to product page in current locale.
  2. A card entity (e.g. FAQ) goes to the page containing it.
  3. users/logs have no button; test fails on an entity missing from registry.

## source-extra/search-box-suggestions.md
- **Applies?** apply (owner rule 2026-12-02, extends 61 rule).
- **Concrete requirements**
  1. Every typed search/filter box (table name box, every "contains" column box, places search, content search, any picker with search) opens a suggestion list; ONE shared component; never a bare `<input>` for a search.
  2. First press/focus on EMPTY box → what was searched/opened from THIS box before (newest first, 5 max, per box in this browser, key `<project>.recent.<box>`), headed "Searched before"; nothing before → 5 random items of that box's own list headed "Suggestions"; list ≤5 shown whole.
  3. While typing → similar items of that box's own list (typos and Arabic spellings tolerated, both languages), at most 12; a free-text box also offers "Search for “…”" first.
  4. Each suggestion: matched value, record title under it (other language for bilingual title), record count where the box filters a table, record picture as 32px thumbnail with empty `alt` when it has one.
  5. Remembered: picked suggestion, Enter, or leaving with typed text saved; column box filtering as you type keeps filtering live. Keys ↑ ↓ Enter Esc; mouse picks must not blur the box first.
  6. A column box is NEVER bare "Contains…": same component with column's distinct values; number columns get no box.
  7. A box that filters a list shown right under it (page picker, icon grid, section words, person switcher): visible list is the suggestion list; box only adds memory ("Searched before" buttons, 5 per box) while empty (`useSearchMemory`); a search with no list of its own (content search) shows only previous searches.
  8. Done = per box: first press on many-record table shows 5 random; pick one, reload, first press shows it under "Searched before"; typo → similar; pictures show thumbnails.
- **How it maps to iCafe** — `Combo` component + `useRecent(boxKey)` (localStorage) + `randomOf`; fuzzy matcher shared with places search (Arabic normalisation: alef/ya/ta marbuta, diacritics). Distinct values from the local table copy.
- **Acceptance test**
  1. Empty box on 100-row table → 5 random with titles/thumbnails.
  2. Pick, reload → "Searched before" shows it first.
  3. Typo "برجر" variants → similar items.
  4. Keyboard works; mouse pick selects without blur loss; no bare search `<input>` in grep.

## source-extra/table-counters.md
- **Applies?** apply (README update: implemented).
- **Concrete requirements**
  1. `<TableStatsStrip />` placed ONCE by FilterBar; closed first with only "Show numbers" button (list loads as before); opening (remembered per table) loads counters in ONE JSON request; "Refresh all"; per counter ↻ refresh (only that number) and hide (remembered per table in localStorage; "Hidden (n)" menu restores).
  2. Click a number = table FILTERED by it: `?stat=key` in URL (shareable), active tile outlined `aria-pressed`, chip "Table filtered by: …" with ✕, "Clear all" removes, filters badge counts it; pressing same tile again clears. Filter runs on browser copy with the SAME condition the server counts with (`matchesStat` ⇄ `TableStats.query()`; new counter kind needs both + a test that filtered row count equals the number); "In the trash" counter opens Trash page.
  3. ⓘ on every tile opens popup with "How it was calculated" in plain words, "Filter the table by this number" button and "Show the rows" (25 per page, each linking to show page).
  4. Counters GENERATED, never hand-written per table, max 20, most important first: total, added/changed last 7 days, in trash, "yes" of every boolean, missing Arabic / missing English of every translated text, empty nullable columns, distinct related records used, sum + average of numeric columns. New kind = one block in definitions + `query()` branch + explanation + ar/en strings; value and rows from the same `query()`; key from request matched against definitions; column name never taken from request.
  5. Endpoints read-only JSON, permissions `table_stats.counters|show|rows` and `{table}.list`, throttled: `GET …/table-stats/{table}`, `…/{key}`, `…/{key}/rows`.
  6. Tests: counters from columns, rows = counted records, refresh, unknown table/key 404, forbidden, every table builds counters. SEO columns excluded (no-seo-filters).
- **How it maps to iCafe** — `src/lib/table-stats.ts` generating definitions from entity schema (+ SQLite introspection `PRAGMA table_info`); parameterised SQL from fixed templates; route handlers under `/api/admin/table-stats/[table]/…`; shared `matchesStat` for client.
- **Acceptance test**
  1. Strip closed: no stats request on page load; open: one request, ≤20 tiles.
  2. Click tile: URL `?stat=`, rows = number shown; click again clears.
  3. ⓘ popup shows plain-language method; "Show rows" lists 25/page.
  4. Test: for every entity and counter, filtered local count == server count; unknown key 404.

## source-extra/table-info-icon.md
- **Applies?** apply (README update: implemented).
- **Concrete requirements**
  1. `<TableInfoButton />` "i" inside the list page `<h1>`, opens popup loaded only when opened: "What it is for" (purpose+benefit, current language big, other small), "Tables it works with" (parents "Uses", children "Used by", each linked with visits), "Where it works" (table's dashboard pages — list/create/trash — and PUBLIC pages showing its records, each with visits in last 30 days; crawlers not counted).
  2. Data-driven: `table-info` config per table (`en`, `ar`, `public` = public URL segments); related tables from FOREIGN KEYS; dashboard visits from `admin_visits`; public visits from `page_visits`; all via one read-only JSON `GET /table-info/{table}`, permission `table_info.show` AND `{table}.list`; unknown table 404; entry-less table gets automatic text and everything else.
  3. NEW table = add its entry (ar+en+`public`); removed table loses entry; new FK appears by itself; popup uses shared dialog look; no per-page explanation.
- **How it maps to iCafe** — `PRAGMA foreign_key_list(table)`; visits tables (`admin_visits`, `page_visits`) need adding (additive) — tracking is a "README extra"; if skipped, show link lists without counts but note gap. `src/lib/table-info.ts` config; reuse for guides.
- **Acceptance test**
  1. Click "i" on a table: popup with purpose, uses/used-by from FKs, pages.
  2. Popup request only fires on open.
  3. Table without config entry still shows automatic text.
  4. Test: every entity has an entry or fallback; permission check enforced.

## source-extra/table-number-filters-and-picture-usage.md
- **Applies?** apply (owner rule 2026-12-02).
- **Concrete requirements**
  1. Number column (width, height, size, count, price…) NEVER gets a "Contains…" text box; filtered by from–to pair, counter, or not at all; sorting stays; date columns use from/to.
  2. Text-like column keeps "Contains…" box; yes/no or few-choices column gets a drop-down (never text box).
  3. A table of pictures/files has an "In use / Not used" yes/no column + drop-down filter + counters; "In use" = any record points at the file, trashed records included; ONE helper computes used ids so filter, counters, record page and delete warning agree; new collection with picture field is added to that helper.
  4. Deleting a picture/file lists WHERE it is used (each record with edit link, trashed ones marked "in the trash"; up to 20, then "and N more") and offers to remove those links; not-used file says it can be deleted.
  5. Done = filter panel has no number text box; one used + one unused picture split by the filter; delete dialog of used one shows records.
- **How it maps to iCafe** — Media table (uploads) + `usedMedia()` scanning entity picture fields (declared in `entities.ts` as `type:'image'`); derived column `used`; delete dialog component.
- **Acceptance test**
  1. No text box on any number column in any filter panel.
  2. Used picture shows "In use", unused "Not used"; filter splits them.
  3. Delete used picture: dialog lists records (+ trashed marked), 20 cap + "and N more".

---

## ACTIVITY-BOARD-RULES.md
- **Applies?** apply (owner rule 2026-12-01; ties to GLOBAL rule that every dashboard has an activity page).
- **Concrete requirements**
  1. Own sidebar page "Activity / النشاط", admin-only by full-log permission; NOT stats on first page.
  2. Period filter: today · 7 · 30 · 90 days.
  3. Number tiles (each filters page): all actions, active people, deletions (red when any), publications, sign-ins.
  4. "Actions per day" bars for periods longer than a day.
  5. Who (people ranked with bar, what each did by kind, last time), Where (parts/tables ranked same way), What (every kind of action with count); pressing any filters page, pressing again removes.
  6. Timeline grouped by day, newest first: time, person, coloured action, part, record (link; trashed → trash), device address, changed fields old → new closed until opened; "Show more".
  7. All filters in the URL `?period=&person=&target=&action=`; a clear-filters link.
  8. Auto-refresh (30 s or live), only while tab visible, can be switched off; plus refresh button.
  9. Link to full log table (filters, Excel). If numbers counted from a capped number of rows, say so.
  10. One time zone for all dates, 12-hour times; both languages; phone width no horizontal scroll.
  11. Reads the activity log only (no second record of the same thing).
- **How it maps to iCafe** — `audit_log` table (user_id, impersonator_id, action, entity, record_id, changes JSON, ip, created_at); page `ibusinessc/activity` with SQL aggregates (`GROUP BY date(created_at)`), Intl date formatting in fixed timezone (config), `visibilitychange` aware polling. Needs sign-in/out events logged (login route).
- **Acceptance test**
  1. Each tile/person/target/action filter updates URL; reload preserves; clear link resets.
  2. Delete a record: red deletion tile counts, timeline links to trash.
  3. Hidden tab: no polling; toggle off stops it.
  4. 375 px width: no sideways scroll; both languages.

## DASHBOARD-SEARCH-RULES.md (same as dashboard-searches.md)
- **Applies?** apply (owner rule; GLOBAL "IMPORTANT").
- **Concrete requirements**
  1. First-page order: content search, then places search, then shortcut cards.
  2. **Content search «where is this text?»**: one box ar/en, min 2 and max 120 chars; auto-run after typing stops (~450 ms dashboard, 700 ms with public pages); no search button.
  3. "Where to search" button row: dashboard+database · public pages · both; pressing active one re-searches. Choices remembered in browser.
  4. "How the words sit in a word" button row: anywhere · whole word · start of word · end of word · inside a word; multiple may be picked; none or all four = anywhere; each has hint with example ("iso" vs "isolate" vs "CISO" vs "advisory"); a "word" = letters, digits and marks (Arabic diacritics included).
  5. Summary per place: "Found N times in R records of T tables" / "N times in P pages, as a whole word in W pages"; four tiles (whole/start/end/inside); words found in with counts, coloured by kind, most frequent first, 12 max; counts are of every match even when results are narrowed, and panel says so.
  6. DB results: only tables the person may list; every text column and every translated value (both languages); secrets (password, token, hash, keys, IBAN…) never searched/shown; table/column names from registry/schema never the request; wildcard chars typed are literal (escape `%` `_` in LIKE with ESCAPE).
  7. One card per table (name, shown/total), few records each; record shows title, each matching field with language and words around match with searched text marked, **Edit** (or show) button, **Open the link** when record holds a web address.
  8. Trashed records found too, after live ones, in dashed red box: "In the trash", delete day, "the public site does not show it", **Open the trash**.
  9. A text that follows another record says so and offers **Edit it there**. A new table is searched by itself.
  10. Public page results: visible text of pages as visitor reads them (no scripts/styles/hidden parts; a tag separates words but not punctuation); pages sorted by match count, each a link opening page AT the text highlighted, with count; "and N more pages"; words in pages but in no table → say plainly they are built into the design.
  11. Safety: read-only, own permission, rate limited, `no-store`, failure shows message never empty "no results".
  12. **Places search «where do you want to work?»**: large box with search icon; finds places not data: every dashboard page the person may open plus its "add" and "trash" pages; built from same list as sidebar; instant, in browser, both languages, typo tolerant, synonyms.
  13. Sentence understanding: filler words dropped («عايز», «افتح», «وديني», "i want to", "show me"); add words («اضافه», «جديد», "new", "create") prefer add page; trash words («سله», «محذوفات», "restore") prefer trash page.
  14. Up to 6 results: icon in its colour, title, sidebar group, plus/trash mark; ↑ ↓ Enter Escape; "/" or Ctrl+K focuses it; empty text "No place matches. Try other words."
  15. With AI configured: sparkles button asks it, and asked automatically when nothing matches (from 3 chars, after pause); only picks among person's own places (ids, titles, groups sent — no data); answers marked "Suggested by AI".
  16. Done = tested in both languages: text in live record, trashed record, page only, each match kind, low-permission person (only their tables/places), sentence «عايز اضيف خدمة», keyboard, phone width.
  17. Suggestion lists on both boxes per search-box-suggestions rule.
- **How it maps to iCafe** — `GET /api/admin/search?q=&scope=&kinds=` route handler iterating entities (columns from `PRAGMA table_info`, text columns only, secrets denylist), `LIKE ? ESCAPE '\'` plus JS word-boundary classification with Unicode regex `\p{L}\p{N}\p{M}`; trashed via `deleted_at`. Public pages: fetch own rendered HTML (or build-time index) strip scripts/styles/hidden, count matches, link with `#:~:text=` or `?hl=` highlight. Rate limiter in memory. Places search: client component from nav config with normaliser, Levenshtein fuzzy, synonym dict, optional AI route (existing AI key). `Ctrl+K` and `/` listeners ignoring inputs.
- **Acceptance test**
  1. Search a word in live and a trashed record: both listed, trash in dashed red with "Open the trash".
  2. Each match-kind toggle changes counts; counts line says unaffected by narrowing.
  3. Typing `%` or `_` finds literal only; password column never shows.
  4. «عايز اضيف خدمة» → Add Service first; `/` and Ctrl+K focus; low-permission user sees only own tables.
  5. Simulated server failure shows an error message, not empty.

## GLOBAL-CLAUDE.md (numbered sections digest)
- **Applies?** apply all (owner global rules). Section by section:

### G1. OTP/SMS/WhatsApp admin panel (mobile messages rule)
- **Applies?** apply — iCafe has phone login with OTP (commit 7b05682) and an "ibusiness OTP policy" copy, so this is directly relevant.
- **Concrete requirements**
  1. Admin on/off switch for sending; while off, messages are logged as `queued`.
  2. Global verification mode: normal / without confirmation / fixed code set by admin.
  3. Manual per-user confirmation after admin contacts them; optional per-user special code.
  4. Permission for TOP admin only; audit log for every exception; optional expiry date; visible warning while ANY exception is active; fixed codes stored HASHED.
- **How it maps to iCafe** — Tables `messaging_settings` (send_enabled, verify_mode, fixed_code_hash, expires_at), `message_log` (status queued/sent), `user_verification_override` (user_id, manual_confirmed, code_hash, expires_at). OTP login route consults them. Note existing "read-only copy of ibusiness OTP policy (no codes)" — reconcile: iCafe's own switch must not leak codes; local override layer additive. Banner component in admin layout.
- **Acceptance test**
  1. Switch off: OTP request logs `queued`, no provider call.
  2. Fixed-code mode accepts code, DB stores only hash; expiry passes → reverts.
  3. Non-top admin gets 403; every change in audit log.
  4. Warning banner visible while any exception active.

### G2. Task file rule
- **Applies?** apply (process).
- **Concrete requirements**
  1. Any non-trivial task logged BEFORE starting in `<project>/.claude/tasks/YYYY-MM-DD-<short-name>.md` (copy into the other project's tasks if it touches it).
  2. Content: user's request verbatim, constraints/decisions, PROGRESS checkboxes (`[x]` done, `[ ]` todo, `[~]` in progress) with open questions.
  3. Update PROGRESS after every important step; record restart commands/env.
  4. First message of a new session: read `.claude/tasks/` + `git status`, tell the user what's missing; "is the task done?" answered from the file.
  5. Never delete a task file until fully done and user confirms.
- **How it maps to iCafe** — Create task files for the whole dashboard build, one per rule group; no code.
- **Acceptance test** 1. File exists before work starts. 2. PROGRESS ticks match git history. 3. New session summary derived from files.

### G3. No delete/replace rule (owner 2026-11-04)
- **Applies?** apply.
- **Concrete requirements**
  1. Never delete or replace orders, data or files without explicit user permission.
  2. Inspect the target first; prefer additive changes; take a VERIFIED backup before any data change; ask before overwriting.
- **How it maps to iCafe** — Backup `data/icafe.db` (SQLite `.backup`/`VACUUM INTO` + `PRAGMA integrity_check`) before every migration; migrations `CREATE TABLE IF NOT EXISTS`/`ALTER ADD COLUMN`; seeds `INSERT OR IGNORE`; soft delete only; never drop columns.
- **Acceptance test** 1. Backup file with passing integrity_check before each migration. 2. Migration scripts re-runnable with zero diff. 3. No `DROP`/`DELETE FROM` in migrations (grep).

### G4. Zoom/hover popups rule (owner 2026-11-22)
- **Applies?** apply (any hover/touch card or image preview, including admin thumbnails and public menu).
- **Concrete requirements**
  1. Reasonable size: max ~20–24 rem wide, image ratio 16:9 or less.
  2. Always fully inside viewport: element near top opens downward, near bottom upward, near edge shifts sideways; fixed header must not cover it. Via CSS anchor/`position-try` or small script measuring rect on hover/focus (after first interaction only).
  3. Touch screens: no reliance on hover; show larger version as static or after tap, never off-screen.
  4. Overlay on content (does not push elements) and not clipped by `overflow` or `content-visibility` of surrounding section.
  5. Mandatory test before delivery: measure/screenshot enlarged card with element at top, bottom, left, right; edges inside viewport.
- **How it maps to iCafe** — Shared `<HoverPreview>` using Floating-UI-like `flip/shift` logic or `getBoundingClientRect`; portal to body; touch detection `(hover: none)`. Applies to quick-view thumbnails, table-image previews, product cards.
- **Acceptance test** 1. Playwright at 4 positions: card rect within viewport and below header. 2. Touch emulation: tap shows it, no hover dependence. 3. No layout shift on open. 4. Max width ≤ 24rem.

### G5. Two searches in dashboard first page
- **Applies?** apply — see DASHBOARD-SEARCH-RULES.md section above (same spec).
- **Concrete requirements** Content search + places search at first page from first version; AI fallback; `/` and Ctrl+K.
- **How it maps** — as above. **Acceptance test** — as above.

### G6. Everything editable from dashboard
- **Applies?** apply — see source-extra/everything-editable-from-dashboard.md (new collection, slug, publish, order, trash, permissions, safe delete with usages, additive migration+seed, inventory at project start).
- **Acceptance test** — inventory doc + each repeating item manageable.

### G7. One trash in sidebar
- **Applies?** apply — see one-trash-in-sidebar.md. Per-table trash stays inside table page; no per-table trash button in navbar.
- **Acceptance test** — one sidebar trash link; new table joins combined page.

### G8. Reset button
- **Applies?** apply — see dashboard-reset-button.md. Header, top admin, confirm; clears browser cache/cookies/table copies, signs out, restarts dev server via watched script (not production), reloads data.
- **Acceptance test** — as that file.

### G9. "On the site" button
- **Applies?** apply — see record-see-on-site-button.md. In row, view page and edit page; one registry; new table not delivered without its line.
- **Acceptance test** — as that file.

### G10. SEO tab rule
- **Applies?** apply — see page-tables-have-seo-tab.md. AI fill + title ≤58 + description 70–160, both languages, limits checked at save; open a record and verify before delivery.
- **Acceptance test** — as that file.

### G11. Hide without delete + contact channels
- **Applies?** apply — see hide-without-delete-and-contact-channels.md. Any repeated row hidden by "hidden" switch; contact channels any number as a table; GPS place gets own map.
- **Acceptance test** — as that file.

---

## Cross-cutting items spotted

1. **Shared infrastructure to build once** (most rules depend on it): (a) table registry (`entities.ts` extended with: label ar/en, columns with type [text/number/date/bool/image/relation/translated], soft-delete flag, public pages, seo flag, permissions, secrets flag); (b) `FilterBar` + `DataTable` + `useLocalTable` + `table-query` (shared TS used by server and client); (c) `column-reveal` store; (d) `cache-log` + `flushPages`; (e) shared `Dialog`; (f) `RepeaterField`; (g) `MediaImage`; (h) `Combo`/`useRecent`; (i) audit log with `impersonator_id`.
2. **Conflicts/decisions to resolve**: SEO limits (63: title 25–65 vs GLOBAL/page-tables rule: ≤58, 70–160 → use the newer 2026-12-02 one); popup URL convention (`?popup=` for site vs `#export-excel` hash for dashboard popups; the impersonation text says "popups with #hash"); no-emails/no-notifications owner decision vs public-forms-intake and the bell/email parts (drop them); cache toasts rule (62) vs "no notifications" decision (62 is UI toasts only, owner asked for it, keep); per-table notifications switch cancelled.
3. **SQLite-specific**: trashed rows in sync need tombstones (`deleted_at`); LIKE needs `ESCAPE`; FK info via `PRAGMA foreign_key_list`; `MAX_LOCAL_ROWS` 30,000 cap; use `better-sqlite3` synchronously inside route handlers only (Node runtime, not Edge); WAL backups via `VACUUM INTO`.
4. **Next 16 caveat**: AGENTS.md says APIs differ — read `node_modules/next/dist/docs/` before implementing caching (62/63/23), router cache, and route handlers.
5. **Tracking dependency**: table-info visits, Visits page, first-page rule (3) and door activity assume `admin_visits` / `page_visits` tables; README classes visit tracking (60) as optional extra — decide, else show no counts.
6. **Guides data** (`dashboard-guides`) reuses table-info entries and public-URL registry; `site-links`, table-info, guides, "On the site" registry could share ONE per-entity metadata source in `entities.ts` to avoid drift (several rules say "a new table is not done until it has its line").
7. **Structural tests** appear in nearly every rule ("StructureTest"): create one `tests/structure.test.ts` iterating `entities.ts` checking: quick view actions, SEO tab for page tables, site-link entry, table-info entry, guide entry, trash membership, no number box, no SEO filters, readable filter options, single flush function, no raw `<img>` / search `<input>`.
8. **Process rules** (task files, record-every-idea, no-delete/backup) apply to the build process itself, not the product; record this plan in `.claude/tasks/` before implementation.
9. **Arabic/RTL**: arrow-key direction in GuideDeck, RTL Excel sheets, bilingual pair 50/50, Arabic normalisation in all fuzzy searches (alef/ya/ta marbuta/diacritics).
10. **Customer phone-login/OTP** already exists (commit 7b05682): G1 admin controls must wrap that existing flow additively (no replacement of current behaviour).
