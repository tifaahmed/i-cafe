# Guest page content — edited in the dashboard, served like a static file

The words of the public pages (`Modules/Guest/resources/js/site/Pages/{Ar,En}/*.jsx`) can be edited in the dashboard (**Site pages**) without a deploy,
and a page view costs about the same as a static file. Layout, classes and links stay in code; only text, `alt` / `title` / `aria-label` /
`placeholder` move to the database.

## Data (core: `app/Models`, `database/`)
| Table | Holds |
|---|---|
| `site_pages` | **one row for EVERY page of `pages.json`** (`SitePageSeeder` creates the missing ones; `make:guest-page` runs it, so a new page appears in the dashboard at once; the list's total = how many pages the site has): `slug` `slug` (a slug of `pages.json`, same in both languages), `title` and `description` (json `{ar, en}`: the SEO title / meta description), `noindex` (can only ADD noindex). Soft deletes: trashing a page returns it to `pages.json` + its JSX text. |
| `site_page_contents` | one row per text slot: `site_page_id` (restrict on delete), `key` (`h1-1`, `p-4`, `img-3-alt`), `kind` (`text` = plain text, `html` = text with inline markup), `role` (`faq_question` / `faq_answer`), `position`, `value` (json `{ar, en}`). Unique `(site_page_id, key)`. |

Admin: `Modules/Admin` — `site_pages` and `site_page_contents` are normal `make:feature` CRUDs; the page's **Edit → Content** tab edits all its slots
(Arabic + English side by side, search, old value / Reset, confirm-changes popup) through the page update (`c{id}_ar` / `c{id}_en` fields).
Permissions `site_pages.*`, `site_page_contents.*`.

## Performance path (never the database on a page view)
1. **Save** → `PublishSitePageAction` → `App\Support\SiteContent::publish()` writes `storage/framework/site-content/{lang}/{slug}.php`
   (a PHP array file: opcache keeps it in memory) + `manifest.php` (the overridden slugs) and drops the page's cached HTML.
2. **Read** → `Pages::find()` lays the SEO text over `pages.json`; `PageController` passes the slots as the Inertia prop `content`. A page that is not
   overridden has no file (`manifest.php` says so — no query either).
3. **HTML cache** → `Modules/Guest/app/Http/Middleware/CachePublicPage` (inside `TrackPageVisit`, so views are still counted) keeps the finished HTML of each
   page and language, server-side render included, in the file cache store `site` (`config/cache.php`). Only plain GETs (no query string, no Inertia request).
   Responses carry an `ETag` and `Cache-Control: public, max-age=60, stale-while-revalidate=86400` (`remote_pro_ai.page_cache.browser`): the browser shows its copy at once (second open = instant) and revalidates in the background (a bodiless `304`, counted as a view); an edit shows on the next visit. Public pages start no session and set no cookie.
   The key contains the Vite manifest's mtime, so a deploy never serves HTML that points at old assets.
4. Missing compiled files are rebuilt from the database once; if the database is unreachable the original text is served (logged `warning`).

Config: `config/remote_pro_ai.php` → `page_cache` (`PAGE_CACHE`, default on except `APP_ENV=local`). **On every deploy:** `npm run build:ssr`, restart the SSR
server, `php artisan site:publish-content` (rebuilds every compiled file and empties the cached HTML).

## Safety
- `html` slots go through `App\Support\SafeHtml::inline()` on save AND when compiled: only inline tags (`span strong em b i a br small sup sub u abbr mark time code wbr`),
  a few attributes, `http(s)/mailto/tel/relative` links; scripts, handlers, `javascript:` URLs and block elements are removed. `text` slots are rendered by React (escaped).
- A slot id of another page is ignored; empty values are rejected; title/description follow the SEO length guide (`remote_pro_ai.seo.*_length`).
- The FAQPage JSON-LD of a page is rebuilt from its `faq_question` / `faq_answer` slots, so it can never drift from the visible text.
- The importer (`database/seeders/SitePageSeeder`) first gives every page of pages.json its row (SEO title, description, noindex editable in the dashboard), then imports converted text; it only creates what is missing: re-running it (deploys, `db:seed`) never overwrites an edit.
- Tests never touch the real files: `tests/TestCase.php` points `remote_pro_ai.page_cache.content_dir` at a fresh temp folder and the HTML cache at the array store.

## Converting another page (once per page)
```
node scripts/site-content-extract.mjs Fees Contact …      # PascalCase component names of an ORIGINAL (unconverted) page
php artisan db:seed --class=SitePageSeeder                # imports + publishes (idempotent)
npm run build:ssr
```
The script rewrites the Arabic and English files (`{t('h1-1')}`; an element that mixes text with inline markup gets `dangerouslySetInnerHTML`) and writes
`database/seeders/data/site-pages/{slug}.json`. It refuses a page whose two languages have different slot structures. Review the diff and compare the
rendered HTML before/after (both languages must stay identical). Fragments that mix text with non-inline children are left in code (the script reports how many).
The shared header/footer (`Components/chrome.jsx`) are not converted yet. Converted so far: `faq`, `fees`, `contact`.

## Lists — every repeated block of a page is editable (add / delete / move items)
A block that repeats on a page — the FAQ questions, the «day by day» cards, steps, table rows, term/definition pairs — is NOT written once per item in the page's JSX any more:
the JSX holds ONE template rendered over `list('l1')` (`Modules/Guest/resources/js/site/list.js`), and every item is a group of slots of `site_page_contents`:
`{list}-i{n}-f{k}` (the item's texts, `f1`, `f2`…, plain text or html) and `{list}-i{n}-icon` (a 1-based preset number when the items have different icons; `"0"` would read as empty in PHP).
`n` only orders the items. A page renders whatever items exist, so the dashboard can add / delete / move them without touching code.

- **Dashboard:** Site pages → edit → **Lists** tab: per list, per item both languages side by side, **Add item** (a copy of the last item, then edit its words), **Delete** (to the trash; at least one item stays), **↑ ↓** (swap with the neighbour). Permissions `site_pages.add_item|delete_item|move_item` (controllers `Add|Delete|MoveSitePageItemController`, actions in `Modules/Admin/app/Actions/SitePage/`, tests `Modules/Admin/tests/Feature/SitePage/*SitePageItemTest`). The buttons wait while there are unsaved words (they reload the page). The flat **Content** tab shows only the slots that are not list items.
- **What a list is** (its heading, the fields of an item and their labels, the icon presets, which old slot became which item field) is written once by the converter into `database/seeders/data/site-lists/{slug}.json` and read by `App\Support\SiteLists`.
- **FAQ schema:** the FAQPage JSON-LD is rebuilt from the `faq_question` / `faq_answer` slots in position order, so a new / moved / deleted FAQ item updates the schema with the visible text.
- **Converting a page (once):** `node scripts/site-lists-convert.mjs {Page} --dry` (see what it finds and what it skips and why), then without `--dry`; then `php artisan site:convert-lists` (renames the existing rows of the database, nothing is lost; also run by `site:publish-content` and by `SitePageSeeder`, so a deploy / fresh database needs nothing else) and `npm run build:ssr`. Only blocks whose items have the SAME markup (differing in text, svg icons, `data-delay`) become lists; blocks with form controls, `data-*` hooks, ids or different links stay in code and are reported. Verify before/after with `CHROME_PATH=… node scripts/snap.mjs out.json` and `node scripts/snap.mjs --diff before.json out.json` (rendered DOM of all 84 pages; the converted pages must be identical).
- **A NEW page** with a repeated block: write the repeated block as a list from the start (copy the pattern of `Sell.jsx`: `const list = makeList(content);` … `{list('l1').map((it, i) => (<div key={it.n}>{it.t('f1')}</div>))}`), add its rows through the seeder data, never hard-code N copies.
