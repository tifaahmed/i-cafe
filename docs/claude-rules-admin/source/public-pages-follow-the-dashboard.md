# The public pages follow the dashboard's tables — a delete there removes it everywhere (user rule 2026-11-24)

**The owner's words:** «I deleted them in the dashboard, why do I still see them?» · «I need ONE place to control the certificates» · «make sure it is
deleted because the item was deleted in the dashboard and it reflects from the database» · «a button on the dashboard to clear the cache» · «an input on
the dashboard that searches every place in the database, Arabic and English, so I can find where to edit».

**Why:** the public pages are PRERENDERED HTML (`storage/site/**`, built by the site generator from the design zip) with names, quotes and certificates
written into them. Nothing in the dashboard reached them, so an owner who deleted a record kept seeing it.

## 1. A table the site shows is the ONE place, applied when the page is served
`ShowGuestPageController` passes every page through serve-time rewriters — ALL of them in ONE chain, `App\Support\ServedPage::rewrite()` (the dashboard search counts the served text through the same chain; a new rewriter is added there only) — (core `app/Support/`), each fed by ONE table, cached, and forgotten on
that model's `saved / deleted / restored / forceDeleted` events (`booted()` of the model):

| Rewriter | Table (the one place) | Pages | Behaviour |
|---|---|---|---|
| `LeadershipCards` | `team_members` (live + `is_published`) | `/{ar,en}/company/leadership` | a design card of a member shows the member's name / title / bio / photo; a member with no card gets one (tier by group: founder → 1, has a practice → 3, else → 2); every other card goes; an emptied tier loses its heading |
| `ClientTestimonials` | `testimonials` (published, non-demo) | `/{ar,en}/proof/clients` | «What clients say» = the rows in the same markup; none = heading + quotes + their «sample» note removed |
| `ClientsTable` | `clients` (published `is_public`, demo rows INCLUDED; name / sector / engagement {ar,en}, country from `countries`, `icon`) | `/{ar,en}/proof/clients` | «Approved logos» table rows rebuilt in the page's markup (column titles kept, icon from the page sprite or `sprite-ext.svg`); none = the section goes; the «client names above are fictional samples» note only while a demo client is shown (2026-11-25, owner «I want the control from the database») |
| `CertificateStatus` | `trust_documents` kind `cert`/`report`, `is_public` (+ json `target`) | every page (footer) + home, trust page, Trust Center, app, role / practice notes | every certificate item (badges, tables, lists, ledger, status grid, cards) and every status SENTENCE is rebuilt from the rows; none = removed, with the certificate FAQ items (page + FAQPage JSON-LD). Skill mentions («audit-ready for ISO 27001») have no status word and stay; `<head>`, `<script>` never touched; a sentence whose tags cannot be cut cleanly is left and logged |
| `CareersJobs` | `careers_jobs`, `is_published` (newest `published_on` first) | /en/careers, /ar/careers + every prerendered /{lang}/careers/{slug} | the «Open roles» cards are the published jobs (title, linked to `apply_url` only when it is an http(s)/mailto/«/» address · team · city or «Remote» · level (Mid / Senior / Lead, `careers_jobs.level`, optional) or else the employment type · posted day); none = one line «no open roles right now» pointing at the job-alert form; a job page whose slug is not a published job answers 404 (`CareersJobs::hidden()`, checked before the file is resolved) |
| `SiteMetricTiles` | `site_metrics` (by `code`; the tiles it knows are listed in `config/site-metrics.php` with the label the generator printed) | every /en and /ar page with hero «Fig.» tiles (535 of 1,147 pages today) | a tile whose generator label is listed shows the row's value (formatted with its unit: `hours` → 48h / 48ساعة, `percent` → 3.4%, none → the bare number) and the row's label; a trashed / missing row removes that tile everywhere; tiles that are not listed (a founder's bio figures) are never touched. Only the TILES follow the table: the same figure inside a sentence, in the menu or drawn in the hero illustration is the generator's text. Filled by `SiteMetricSeeder` with the figures printed on 2026-11-24 (never overwrites an edited or trashed row); with those values every page is byte-identical (checked over all 1,147 pages) |

| `TeamMentions` (2026-11-25) | `team_members` (live + `is_published`; trashed / unpublished = removed) | home `/en` `/ar` + every page | the home «Leadership» strip (`.s-tool.hs-person`) = live members only (name, title, photo), its «Preview: sample names» note goes when no sample person is left; on every page a list item naming a removed member goes (press bios `li.pg-feature`, blog authors, location lists `li.icon-line`); a section built around SAMPLE people (`li.p3-card[data-sample]`: practice «Meet the practice lead», market «Account Director») goes when none of its people is live; a practice's «Book a 20-minute call with the Head of X, {name}» loses a name that is not live; every hidden «Placeholder record — to be replaced» badge goes; the sentences calling people «samples» / «placeholder profiles» (leadership, investors, company) are removed / reworded (`WORDING`). Names inside running sentences (webinar speakers, «Our Regional Director, Gulf, X, oversees…») are NOT touched — they change in the generator |
| `TrustStatusDate` (2026-11-25) | `trust_documents` (latest `updated_at` / `deleted_at`, trashed included) | /{en,ar}/trust, /{en,ar}/procurement (`p.p13-trust-updated`) | «Statuses last updated …» = the day of the latest trust-document change; none ever = today (start of day, display timezone, so the ETag is stable for the day) |
| `SiteRedirects` (2026-11-25) | `redirects` (active, not trashed; dashboard «Redirects») | every address | checked BEFORE the generator's `_redirects` file (`SiteRules`); exact path, trailing slash ignored; status 301/302/307/308 (else 301). First rows: `/en/trust/compliance` → `/trust/compliance`, `/ar/trust/compliance` → `/trust/ar/compliance` (the Trust Center lives on `/trust/…`) |

`CertificateStatus` also removes, with no certificate row, the clause that sends the reader to the Trust Center for a certificate's status
(«…, not certificates; the status of ISO/IEC 27001 and SOC 2 is published in the Trust Center.» → «…, not certificates.»).

**The Hostinger CDN (`server: hcdn`) keeps a page up to an hour** (`max-age=3600, stale-while-revalidate=86400`): after a change, check the
origin with a cache-busting query (`?nocache=1`) or purge the CDN in hPanel; «Clear the site cache» empties only Laravel's caches.

**Tests on this host:** `php artisan optimize` caches the config and a cached config IGNORES phpunit.xml, so the tests ran on the REAL database
(found 2026-11-25; nothing was lost: RefreshDatabase wrapped them in transactions and `migrate:fresh` refuses in production). `tests/TestCase.php`
now refuses to start unless the database is in-memory sqlite. Run the tests as `APP_CONFIG_CACHE=/tmp/none.php php artisan test`.

Rules for any NEW one: (1) read only through its support class, cache the rows (`Cache::rememberForever`), forget on the model's write events;
(2) a page whose markup changed is returned untouched (no match = no change), a database failure serves the page as built (logged);
(3) escape every value; (4) dry-run it over EVERY page of `storage/site` (tag balance before = after, both «no rows» and «rows» modes) before
deploying; (5) add its `forget()` to `App\Support\SiteCache::forgetAll()`; (6) a page that follows a table is a `dynamic` path
(`config/remote_pro_ai.php` → `site_dynamic_paths`, browsers keep it 60 s) unless it is on every page; (7) prove it live: add a row → seen on the
page → trash it → gone.

## 2. «Clear the site cache» on the dashboard's first page
`<ClearSiteCacheButton />` (`components/admin/dash/clear-site-cache-button.tsx`) → `POST /admin/site-cache/clear` (`site_cache.clear`, admin-only)
→ `ClearSiteCacheAction` → `SiteCache::forgetAll()`. Normally not needed (every save forgets its cache); the browser may still hold a page up to an
hour (static pages) — reload it. The team-members list also has «Publish to the site» (`team_members.publish`).

## 3. «Search the whole database» on the dashboard's first page
`<DatabaseSearch />` (`components/admin/dash/database-search.tsx`) → `GET /admin/database-search?q=&pages=1` (`database_search.show`, throttled) →
`App\Support\DatabaseSearch`: every table of `config/permissions.php → models` the person may `.list`, every text / json column (so both
languages), secret columns (password, token, hash, IBAN…) never; a record in the TRASH is found too (owner 2026-11-25: «if the data is in the
trash I want to know it is in the trash»), after the live ones, marked «In the trash» with the day it was deleted and an «Open the trash» link to
the table's Trash page searched for its title (only for a person holding `{table}.trash`); each hit = table, record, field, language, the words around the
match and the edit (or show) link. «Search the public pages too» lists the pages whose HTML holds the words — text found only there is built into
the design. A new table is searched by itself (it is in the registry).

Tests: `ClientsTableTest`, `TeamMentionsTest`, `TrustAndRedirectsFollowTheDashboardTest`, `LeadershipCardsTest`, `ClientTestimonialsTest`, `CertificateStatusTest`, `CareersJobsTest`, `SiteMetricTilesTest`, `PublishTeamMembersTest`, `ClearSiteCacheTest`, `ShowDatabaseSearchTest`.

## Case studies (2026-11-25)
`CaseStudyCards` (`case_studies` → ~980 pages): a case study that is not live (trashed, unpublished, deleted for good) leaves every page — the menu's featured case box, its cards (list page, practices, industries…; an emptied rail goes), the hire pages' «this role in a project» section with its fold toggle, the home page's case block (with its section mark), related items, the list page's featured section; a link inside a sentence keeps its words and loses the link; its own page `/{lang}/case-studies/{slug}` answers 404 (`ServedPage::hidden`). The list page's cards take `card_title` / `team_line` from the table (only an edited value replaces the page's own markup), the «13 …» counts follow; none left = the filters go and one line says so (the intro's words then stay as written). Card words were copied in by `php artisan case-studies:import-cards`. Proof: all 980 pages byte-identical while every case study is live; with all 13 trashed no page links to one. Not followed yet: a live case study's own page text, its metric / client words on the cards (the generator's shorter wording), sentences that name a trashed case.

## The clear button clears everything (owner 2026-11-25)

«Clear the site cache» clears EVERYTHING (owner 2026-11-25): the server (public-page data, the whole application cache, compiled views, compiled PHP), every cookie of the browser except the sign-in (session, «remember me», form token) and the browser's stored data (cached dashboard pages, table copies in IndexedDB, localStorage, sessionStorage, Cache Storage, service workers — `lib/clear-browser.ts`). Nobody is signed out; saved table view choices are reset. It cannot empty Hostinger's CDN (a page may stay up to 1 h there). A new kind of browser or server cache is added to that button, never given its own. Test: `ClearSiteCacheTest`.

## Added 2026-11-25 (owner's ten fixes)

- `CertificateStatus::registerRows`: with no `trust_documents` certificate row, the register row of a certificate / audit report on `/trust/documents` (`<li class="tdr__row">`) goes whole; with rows the register is left as built.
- **A result of a case study is never shown as a number (owner 2026-11-27, last wording; the «Verified on» field that was added the same day was REMOVED by the owner's order — no verification date is stored or published):** every result of a case study (`case_study_metrics`) prints **«Measuring» / «قيد القياس»** in place of its figure — the result tile of the case page and the card headline (`CaseStudyPage::headline()` = the result's name + «Measuring»); no before / after line is written. A card does NOT say the engagement period (owner 2026-11-27, later the same day: the periods left the cards until the owner confirms the dates — a finished period beside «Measuring» contradicted the metrics board; `CaseStudyPage::figureLines()` returns no line; the case page itself still shows its dates). The record's internal evidence list (`evidence_pack`) is never published, and no page says «measured results» as a blanket claim. A write of a result forgets the card and page caches. Showing figures again is a new owner decision, not a dashboard switch. Tests: `CaseStudyCardsTest::test_a_card_drawn_from_the_table_never_shows_a_result_as_a_figure`, `…test_a_case_page_never_shows_a_result_as_a_number`.
- `CaseStudyCards::linkCodeTitles`: a card title that starts with a live case study's code («CS-03 · …», words typed in Site texts) links to that case study's page, in the page's language.
- `PortalChooser::guidedDemo`: on `/en/portals` and `/ar/portals` a console button that pointed at an outside prototype (claude.ai) leads to `/{lang}/contact`; its words («Request a guided demo») are its Site texts row.
- The Trust Center pages under `/trust/*` (not `/en/trust`) are not imported into `site_texts`; a row made by hand for their node (`trust-badges` `head.title` / `head.description`) is served like any other.
- `CaseStudyPage`: the last line of a case page — «Published with the client's written consent.» (layout word `consent`, edited in Site texts) — shows only while the record's `publication_approved` is true (Case studies → edit); switching it off removes the line.

## The offer cards of /startups follow `startup_offers` (2026-11-26, owner: «build it»)

`App\Support\StartupOffers` (in `ServedPage::rewrite()`, after `CareersJobs`): the cards of section `s2` of `/en/startups` + `/ar/startups` are the PUBLISHED rows of `startup_offers` in their `sort_order` — dashboard «Startup Offers» (`/admin/startup-offers`, sidebar group «Offers & catalog»): slug, title, summary, three label / value lines, button text (all ar + en), `link_path` (a page of the site without its language, `/startups/launch-pod`), icon (one of the six the page uses), order, published. Add / trash / unpublish / re-order a record = the card appears / leaves / moves; with no published offer the whole section leaves the page.

- **The untouched page stays byte for byte:** a field whose words are the words a card of the page already has keeps the page's own inline markup (`<bdi>`, `nowrap` spans); any other value is plain escaped text. All 1,147 pages identical before / after.
- The 54 page texts that are those cards (`site_texts`, page `startups`, `s2.3` … `s2.56`) are bound to their record's field by `StartupOfferSeeder` (idempotent, never overwrites an offer; data `database/seeders/data/startup_offers.json`, read once from the two pages).
- `config/table-public-urls.php` → `'pencil' => false` on a table that feeds only a PART of a page: the «On the site» button of its rows works, but the page's section pencils keep opening the page's own texts (`ListEditLinksAction::pageLink()`).
- NOT following the table: the count words in sentences («6 startup offers…», `site_texts` startups `s2.1`, `top.5`, `_.2` and the Arabic «ستة عروض») and the «Where to start» / pricing tables of the same page — edit them in Site texts when the number of offers changes.
- Live proof 2026-11-26: a 7th offer added → shown in ar + en; moved → last card; unpublished → gone; trashed → gone; a real offer's summary edited → shown → put back; page identical to before. Tests: `tests/Feature/Guest/StartupOffersTest` (3), `EditLinksTest` (the `pencil` line).

## Every section of the pricing page follows its own table (2026-11-26, owner order «all sections and items of the pricing page from independent tables»)

`App\Support\PricingPage` (in `ServedPage::rewrite()`, after `StartupOffers`) serves the item lists of `/en/pricing` + `/ar/pricing` from one dashboard table per section (sidebar group «Pricing page»):

| Section of the page | Table | Linked to |
|---|---|---|
| `content` rates by seniority | `pricing_level_rows` | `levels` (+ `price_bands` when the price is shown) |
| `s3` prices per practice and level | `pricing_practice_rows` | `practices` + `price_bands` |
| `s5` Squad Packs | `pricing_pack_rows` | `products` + `price_book_products` |
| `s6` discounts | `pricing_discount_rows` | `discount_rules` by `rule_code` |
| `s7` checkout lanes | `pricing_lane_rows` | `lane_rules` by `lane` |
| `s8` included in every price | `pricing_inclusions` | — |
| `s4` on-site, visits, extended hours | `pricing_onsite_terms` | — |
| `s10` tax and invoicing | `pricing_tax_terms` | — |
| the estimate calculator (`data-calc-config`) | `pricing_calculator_figures` (fixed rows: edit only) | — |

- **Why display tables, not columns on the price book:** a PUBLISHED price book's rows are immutable (`LocksWithPublishedPriceBook`) and hold no page words; the page row is its own record that points at the price-book record. A discount / lane row is shown only while the published book has a rule with its code.
- **A section = its published rows in `sort_order`** (add / trash / unpublish / re-order; both languages in the row). No published row = the section leaves the page. A table that NEVER held a row (not seeded) serves nothing: the page keeps its own section.
- **No price-book figure is public unless the row says `show_price`** (owner: keep «In your quote»). Off (the seeded state) = the row's `quote_text`; on = the published book's figure (`USD 4,450`, `5%`, «Up to USD 25,000»).
- **The untouched page stays byte for byte:** a record that says what a row of the page says keeps that row (icon, inline markup); a new row is the page's own row markup with plain escaped words (it takes the icon of the row at its place). The two languages lay `s4` / `s10` out differently (definition list / feature cards): `PricingPage::LAYOUTS` reads both. The fold of the check list («Show all 8», the items after the fourth) and the folded one-line summaries follow the rows.
- **The calculator:** its figures are the PUBLIC demonstration figures the generator wrote (Mid USD 2,000…), NOT the price book (Mid USD 4,450). They are 68 rows (path inside the config's `book`, a label ar + en, the number); an edited number is written into `data-calc-config` on every page that embeds it; nothing edited = the bytes kept. Wiring it to the real `price_bands` would publish the real prices: owner decision, not done.
- Seeding: `PricingPageSeeder` (`database/seeders/data/pricing_page.json`, read once from the two pages with `PricingPage::texts()`), idempotent, never refills a table somebody emptied. The 150 `site_texts` rows that held those items are marked `retired_in = own-table` (shaded in «Site texts»; they no longer change the page; ids in ~/backups/remote-pro-ai/pricing-from-tables-20261126/).
- `PricingPage::TABLES` lists every table whose write forgets the cache (`AppServiceProvider`); also in `SiteCache::forgetAll()`.
- STILL «Site texts» by the owner's choice: hero, «Start today», related pages; also every section heading / intro / note, the table column headings, the 3 check lines and the «How our pricing works» prose of `content` / `s3`, the 6th «Current modifiers» line of `s4`, and the calculator's form labels.
- Proof 2026-11-26: all 1,147 pages identical before / after; live on remote-pro.ai for each of the 8 sections: row added → shown ar + en, unpublished → gone, trashed → gone, page identical to before; a real inclusion edited + moved last → shown → put back; calculator Mid 2000 → 2010 in the served config → put back. Tests: `tests/Feature/Guest/PricingPageTest` (5).

## Artwork that draws a metric leaves with its row (2026-11-26)

The corner seal on role cards (`art-seal-34…`) and the vetting-funnel drawing (`figure.r30-funnel` using `art-vetting-funnel`) show the vetting pass rate as vector artwork, with no text to edit. `SiteMetricTiles` removes both from every page while `site_metrics` has no live `vetting-pass-rate` row — no row, no claim; restoring the row brings them back. Test: `SiteMetricTilesTest`.


## Question lists (FAQ) of every page — `PageFaqs` (owner 2026-11-26)

- **What:** every standard question list (`<div class="accordion">` of the generator, 5,000+ questions on 375 page pairs) is served from the `faqs` table by `App\Support\PageFaqs` (in `ServedPage`, after the rewriters that drop a question). Adding a question in the dashboard and choosing its page shows it on that page in both languages; edit, hide (`is_published`), trash and `sort_order` do the same; the FAQPage structured data follows.
- **Where a question belongs:** `page_slug` = the page's `<html data-node>` (chosen in the form from the list of pages that show questions: «Page that shows it»), or the job role on `/hire/{slug}`; a page with several lists (`/faq`: one per topic) also needs `page_section` = the section id of the list («Question list of that page», validated).
- **Rules of the rewriter:** a language shows the rows that have words in it; unchanged words keep the page's own inline markup (untouched page = byte for byte); a place with rows but none to show loses its whole section; a place the table has never held a row for is left as the page has it; database down = page as it was.
- **First import:** `php artisan faqs:adopt-pages --force` made the table hold exactly what the pages showed (ar + en paired by position; same question = row kept, its answer follows the page; rows a page did not show were UNPUBLISHED, never deleted), then `site:texts:bind`. Without `--force` the command only imports places the table does not manage yet (pages a new export adds) — it can never undo a dashboard change. A text bound to a question row whose words the import changed must be unbound first (a stale binding shows the wrong words).
- **Not covered:** the home page (`<details data-t6>` + its soft-switch data), the script-drawn lists of /trust, /status, /mcp and of the squads booking flow.
- **Tests:** `tests/Feature/Guest/PageFaqsTest`, `FaqScopeTest` (the list choice).


## Founder credentials, talks and recognition — `FounderHighlights` (owner 2026-11-26)

- **Table:** `founder_highlights` (`make:feature`; sidebar «Founder Highlights», group Site content): `place` (enum), `title`, `period`, `details` (ar + en; a title in one language is enough), `link_url` (optional: a full `https://` address or a page path), `sort_order`, `is_published`, trash.
- **Places:** `founder_credentials` → /founder section `s2`; `founder_talks` → /founder section `s4`; `about_recognition` → /about section `s7`; `footer_badge` → the «Founder recognition» block in the footer of every /en + /ar page. /company shows no such list today (nothing to draw there). A NEW place = one entry in `FounderHighlights::PLACES` + the enum value in the two Form Requests, the forms and `lang/*.json`.
- **Drawing:** the generator writes each place differently per language (English /founder credentials = a check list of sentences, Arabic = a table «credential · year · details»; English /about = a feature card, Arabic = a check list). The rewriter reads the list's own shape (`SHAPES`) and fills it: table = three columns; card = title + body; check list / badge = one line «title (period): details». Unchanged words keep the page's inline markup; the link wraps the title (external = new tab, `rel="noopener"`); a new row takes the icon of the first item (no icon field).
- **Empty / unknown:** a place with rows but none published in that language loses its whole section (footer: the whole block); a place the table never held a row for stays as the page has it; database down = page as it was.
- **Seed:** `FounderHighlightSeeder` + `database/seeders/data/founder_highlights.json` = the 13 items the served pages showed on 2026-11-26 (English and Arabic credentials paired by hand; «Founder of MG Group…» is English only), per-place idempotent; then `site:texts:bind --table=founder_highlights` (21 texts bound).
- **Tests:** `tests/Feature/Guest/FounderHighlightsTest`, the module's `FounderHighlight` tests (link validation).


## Practice availability — `PracticeAvailabilities` (owner 2026-11-26: status text only, no numbers)

- **Table:** `practice_availabilities` (`make:feature`; sidebar «Practice Availabilities», group Reference data), ONE row per practice (unique `practice_id`): `status` (ar + en text such as «Shortlist in 48 h»; the owner removed every count and band — never put a number of people here unless it is documented), `show_on_availability`, `show_on_board`, `sort_order`, `is_published`, trash.
- **/availability:** the chip row under the hero = the published rows with «show on availability» and a status in that language, in order, as «{practice name}: {status}» (the name comes from `practices`); no chip = the row of chips goes.
- **/squads:** the «Available now» board = the published rows with «show on board», in order. Two things are rewritten when the order / set differs from the generator's: the prerendered `<ul class="flow-board__rows">` (each item keeps its own markup and name) and the spec line inside the page's embedded `rp-boot` json («Counter chips: AI & Data {ai-data} · …», English and Arabic), because the booking script redraws the board from that line. The three scripts that hold the board (`public/assets/site.app-squads.js`, `site.app.js`, `site.app-flow.js`) were patched by hand to take the practice from the `{slug}` of each chip (falling back to the old position rule): **a new export of those scripts must carry the same patch**, and Hostinger's CDN may serve an old script for up to 7 days (an old script shows the nine practices in the old order after it redraws).
- **Not covered:** the same spec in `public/data/p/flow-01-landing.json` (read when the visitor comes back to /squads from a booking step without a page load) keeps the generator's order; the board shows the page's own practice names, not `practices.name`.
- **Seed:** `PracticeAvailabilitySeeder` (only while the table is empty): 9 rows in the site's order, all on the board, status + chip for Business Development and Sales as the page showed. An empty table = nothing is managed (pages as they are).
- **Tests:** `tests/Feature/Guest/PracticeAvailabilitiesTest`, the module's generated tests.

## Market lines — `MarketLines` (owner 2026-11-26: the market chooser from its own table)

- **Table:** `market_lines` (`make:feature --fixed`; sidebar «Market Lines», group Reference data): ONE row per market the site's scripts know — `market_key` global / ksa / uae / uk / de / us, read-only (flag, time zone and working week hang on it, so a market is never created or deleted in the dashboard) — with `name` (the name in the chooser, ar + en), `currency_id` (→ `currencies`), `entity` (contracting entity), `tax`, `meeting` (ar + en), `sort_order`, `is_published`. The default market «global» can never be unpublished (Form Request).
- **Every page** (`App\Support\MarketLines`, after `PracticeAvailabilities` in `ServedPage`): the choices of every `<select data-market>` (top bar, phone menu, footer) = the published rows in order, «{name} · {currency code}»; the footer pill says the chosen one; the three facts `data-market-field` 1 / 2 / 3 (entity, tax, meetings) take the row of the market the page is drawn with ONLY when the row no longer says the generator's words.
- **Baseline:** `config/market-lines.php` holds the generator's words (also what `MarketLineSeeder` seeds, a market that has its row is never touched). A table that still says them = every page byte for byte as before. The dashboard edits the table, never that file.
- **The site's script:** when any row differs from the baseline the published rows are written as `data-market-lines` (json) on the first chooser, and `public/assets/site.core.js` (module `src/core/markets.js`, function `rpml`, PATCHED BY HAND — a generator sync must keep it) takes currency / entity / tax / meetings from it and forgets the unpublished markets, so choosing another market shows the table's words. The script's URL is pinned by the CSP-hashed loader and the CDN keeps it 7 days: an edge that still holds the old script shows the old words after the script runs until it refreshes (flush the CDN in hPanel to make it immediate).
- **No row, «global» not published, changed markup, database down** = the page as it was. Cached forever, forgotten on every write of `market_lines` / `currencies` and by `SiteCache`.
- **Also:** `MarketLabel` ends the VISIBLE phone-menu label with a colon («Market:» / «السوق:»); the hidden labels of the top bar and the footer already end with «: ».
- **Not covered:** the market PAGES (/markets/…) and other sentences that name a contracting company are page texts (`site_texts`); `site.render.js` keeps its own copy of the rows (not loaded on normal pages); the per-market contact blocks (`data-market-contact`).
- **Tests:** `tests/Feature/Guest/MarketLinesTest`, `UpdateMarketLineTest` (key never changes, default stays published).

## Status indicators — `StatusIndicators` (owner 2026-11-26: the delivery indicators from their own table)

- **Table:** `status_indicators` (`make:feature`; sidebar «Status Indicators», group Site content; trash): `place` (metrics_board / metrics_retention / status_kpi — the list of the site the row belongs to), `name`, `value`, `target`, `definition`, `source` (all ar + en), `last_verified` (as the page prints it, «2026-10»), `sort_order`, `is_published`. Seeded by `StatusIndicatorSeeder` from the served pages (19 rows; a place that holds a row is never touched).
- **Where** (`App\Support\StatusIndicators`, in `ServedPage`): `metrics_board` = the «Metric rows» table of /en + /ar `proof/metrics` (section `s3`: name, value, definition, source, last verified); `metrics_retention` = its «Retention metrics» table (section `s3.5`; `source` is the method column); `status_kpi` = the KPI sections of `/status/kpis` and `/status/ar/kpis` (name, the publication / value line of the card and — only when filled — the target line and the definition under it; empty = the page's own words stay).
- **How:** in every place the page shows the PUBLISHED rows in `sort_order`, in the page's language. A row is matched with the item the page already has by its NAME: what still says the page's words keeps the page's own markup (an untouched table = the page byte for byte), a changed cell is plain text, a row the page never had is drawn in the markup of the place's first item. A page item with no row is removed; a place with no published row loses its block.
- **A place that never held a row** (not even a hidden or trashed one), a markup the generator changed, a failing database = the page as it was. Cached, forgotten on every write of `status_indicators` and by `SiteCache`.
- **Web server:** `/trust` and `/status` are pages of the site AND real folders under `public/` (robots.txt, sitemap.xml, .well-known), so `public/.htaccess` hands `^(trust|status)/?$` to `index.php` — without that line Apache answers the folder with 403 and the page is never reached (`docs/SERVER-SETUP.md`).
- **Not covered:** figures inside sentences and the hero tiles (`site_metrics`), the other /status pages (script-drawn), the headings / intros / column headings of the tables (Site texts).
- **Tests:** `tests/Feature/Guest/StatusIndicatorsTest` (untouched without rows and with the rows read from the page; the metric tables follow their rows; the KPI sections follow their rows), the module's generated tests.

## An answer that starts open — `faqs.is_open` (owner 2026-11-26, after a browser check that could not see an approved sentence)

- **Why:** an accordion answer is `visibility:hidden` until the visitor clicks its question; only the FIRST question of a list starts open. A sentence that must be read without a click (payment / hold terms, a legal line) was in the HTML but not in the visible text.
- **What:** the question form has the switch «Answer starts open on the page» (`faqs.is_open`, default off). `PageFaqs` draws such a published question open exactly like the first one (`is-open`, `data-default-open="true"`, `aria-expanded="true"`), in both languages; nothing else of the page changes, and switching it off gives the page back byte for byte. No row flagged = no page touched.
- **Not covered:** lists a script redraws (the /squads booking flow: `data-act="faq-toggle"`, only its first question opens) and the lists `PageFaqs` does not manage (home, /trust, /status, /mcp).
- **Tests:** `PageFaqsTest::test_a_question_marked_open_is_drawn_open_and_everything_else_stays`.
- **Addresses people guess:** a status / trust page lives outside the language prefix (`/status/kpis`, `/status/ar/kpis`); a guessed `/en/status/…` or `/ar/status/…` address gets a row in the dashboard's Redirects table (301 to the real page), never a second copy of the page.

**A page served while the tables cannot be read is never cached (2026-11-27).** When the database cannot be reached the rewriters leave the page as its file says — the words BEFORE every dashboard edit (old sample figures included). `ShowGuestPageController` asks `ServedPage::dataReachable()` first and sends such an answer with `Cache-Control: no-store` and no ETag, so neither a browser nor the CDN keeps it (found when a burst of requests exhausted the database connections and the CDN kept the fallback copy of /proof/metrics for an hour). Test: `GuestPageCachingTest::test_a_page_served_while_the_database_is_unreachable_is_never_cached`.
