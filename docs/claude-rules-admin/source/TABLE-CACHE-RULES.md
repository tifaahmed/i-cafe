# Table data cache rules — load once in the background, then work from the browser

**Portable.** Goal: make lists fast and take load off the server. "Cache" here ALWAYS means **browser storage** (IndexedDB / localStorage / the browser's Cache API for images) — never a server cache.

**Status:** implemented for Auctions and `make:feature` (CLAUDE.md §19).

## 1. The rules
1. **Background preload.** When a dashboard list page is opened and the user scrolls down (or the page is idle after first paint), the browser starts, in the background, loading **the whole table's data and its related data, including images**. The first page of the list still comes from the normal server render so the screen is never empty.
2. **Batches, never one big request.** The data comes in small batches (e.g. 200 rows per request, one request at a time, a pause between them, stop when the tab is hidden) so the server is never pressured. Related data (the labels/names of relations) comes with each row's Resource; images are prefetched through the browser cache, also a few at a time.
3. **After the preload finishes the server is not used for reading that table any more:** filters, search (name + created date), sorting, page size and pagination all run **in the browser** on the downloaded rows. The visible page size/pagination keeps the same UI.
4. **Writes still go to the server** (create / update / delete through the normal controllers — validation, permission, audit stay server-side). After a successful write only **that one record** is refreshed in the local copy: the server returns the saved Resource (create/update) → upsert by id; delete → remove the id. Never re-download the table for one change.
5. **Expiry: 1 day.** Every stored table has a `savedAt`; older than 24 hours → discard and run the whole process again. Also discarded on logout, on a role/permission change of the user, and when the data format version (`schemaVersion`) changes.
6. **Security:** the endpoint behind the preload needs the same `{models}.list` permission as the list; rows are the same Resources the list shows (never raw models, never hidden columns); the stored copy is per user and is wiped on logout. A user without the permission never gets a copy.
7. **Honest UI:** a small non-blocking indicator shows "Loading data in the background x / total" and a Refresh button re-runs the process; until the preload finishes the list keeps working from the server as today (search/filter via the server).
8a. **Show and edit use the copy too.** Opening a record from the list is an instant visit built from the row the browser has (`instantRecord`, `<ActionButton instant=…>`): the page appears at once, the server's real data replaces it a moment later. The instant props must carry the shared props; extra props of show/edit pages need safe defaults; the form re-syncs with the real data unless the user already typed (`useAdminForm`, `initialSignature`).
8. Changes made by OTHER users appear after the 1-day expiry or on Refresh — that is the accepted trade-off.

## 2. Suggested building blocks (when implemented)
- Backend: `GET /admin/{models}/data?after=<id>&limit=200` (one invokable controller per model, permission `{models}.list`, ordered by id, returns Resources + `next` cursor + `total`), plus show/store/update responses that carry the one saved Resource.
- Front-end: a shared hook/store in `Modules/Admin/resources/js/lib/` (IndexedDB wrapper, batch loader, local filter/search/sort/paginate over the stored rows, image prefetcher, expiry) used by `<DataTable>` / `<FilterBar>`; pages change nothing except passing the model key.
- Tests: batch endpoint (cursor, limit cap, permission, no hidden fields), expiry/invalidation logic, local filter parity with the server filter.

## 3. Checklist
- [x] batch endpoint + permission + test
- [x] browser store (IndexedDB) with expiry 1 day, schema version, wipe on logout/permission change
- [x] background batch loader (sequential, pause, visibility-aware) + image prefetch
- [x] local filter / search / pagination parity with the server behaviour
- [x] per-record refresh after create / update / delete
- [x] generator (`make:feature`) wires a new model into it; StructureTest enforces it

## 4. As built (files)
`SyncAuctionsController` + `routes/admin/auctions.php` (`can:auctions.sync`, `throttle:120,1`) · `AuctionResource` (`created_day`) · `ListFilters` (`column`/`alt`/`searchColumns` sent to the page) · `Modules/Admin/resources/js/lib/{table-store,table-query,table-images}.ts` · `Modules/Admin/resources/js/hooks/{use-local-table.tsx,use-sync-record.ts}` · `components/admin/table-sync-status.tsx` · changes in `filter-bar.tsx` / `data-table.tsx` (they use `useTableController()`: local → `setQuery`, otherwise the Inertia visit as before) · `use-admin-form.ts` (delete) · `user-menu-content.tsx` (logout wipe) · tests `SyncAuctionsTest`, `ListAuctionsTest`.
**Pitfalls learnt:** the row shape (Resource keys) is part of the copy — a differently shaped record invalidates it; dates compare as `created_day` strings (display timezone), never as UTC instants; the `sync` route must be declared before `{model}`; a `PageMeta` built in the browser has `pages` (not `links`); the image warm-up uses the browser's HTTP cache, so it only persists as long as the server sends cache headers for `/storage`.

**Pitfall (instant visits):** an instant page given only `{ [model]: { data: row } }` crashed with `Cannot read properties of undefined (reading 'user')` — the layout reads `auth` from the shared props, which `pageProps` replaces. Always spread the shared props (the `(current, shared) =>` form in `instantRecord`).

## Very large tables (2026-11-25)

A table with more than `MAX_LOCAL_ROWS` (30,000, `hooks/use-local-table.tsx`) is NOT downloaded into the browser: «Site texts» holds ~123,000 rows = ~620 batch requests and ~110 MB per browser per day. Its list keeps working from the server (search, filters, sort, pages); the parts that need the browser's copy (a search box per column, filtering by a counter) are not offered there, and the Excel export reads the `/sync` batches when pressed. Measured 2026-11-25: the «Site texts» list answers in ~0.75 s, one batch of 200 rows in ~0.13 s.
