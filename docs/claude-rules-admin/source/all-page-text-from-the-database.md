# ALL PUBLIC PAGE TEXT COMES FROM THE DATABASE (owner rule 2026-11-25)

Owner: «I do not want any hard-coded text — all of it must come from the database.»

The public pages are prerendered HTML (storage/site) with no `data-text` markers, so the words are moved into `site_texts` and served from it:

1. **Blocks** — `App\Support\SiteTexts::blocks()` is the ONE place that finds the texts of a page's `<main>`: the innermost heading / paragraph /
   list item / table cell / term / button / label / caption…, plus any element that holds words of its own outside such a block (a step
   number, a button label). Inline markup (links, `<bdi>`, `nowrap` spans) is part of its block. script / style / svg / noscript are not read.
2. **Rows** — `site_texts.page` = the page's `<html data-node>`; `key` = `{section id}.{n}`; both languages in one row when the Arabic and
   English section have the same blocks, else `{section id}.{lang}.{n}` (one row per language). `zip_value` = what the page had.
   `php artisan site:texts:import [--only=/path] [--dry-run]` writes them and never overwrites a row (a dashboard edit wins).
3. **Bound texts** — a text that IS a record's field points at it: `site_texts.source = {table}:{id}:{field}` (case studies today:
   `php artisan site:texts:bind-case-studies`). The page shows the record's field, so editing the record changes the page; the dashboard
   search shows «its words come from …» and the record's trash state. A new table = one entry in `SiteTexts::SOURCES` + a bind command +
   `SiteTexts::forgetSource()` in the model's write events.
4. **Serving** — `SiteTexts::rewrite()` runs FIRST in `ServedPage::rewrite()`: same words = the page's markup byte for byte; an edited value
   replaces the block's content (escaped, plain text); a row in the trash removes the block; no row / empty value / database down = the page
   as it was. Cached per page node, forgotten by `SiteText` writes and by «Clear the site cache».
5. **Proof for every import** — before switching a group of pages on: every page of the group byte-identical when served from its rows; one
   live edit seen on the real page and put back.

Done: `<main>` of every page (980 pages, ~120k texts; the home page's `<noscript data-rp-lazy>` sections included), 79 texts bound to
`case_studies`. Compare a stored value with `SiteTexts::spaces()`, never `plain()` (a value like «<300 ms» is words, not a tag). Not yet:
the header / menu / footer (outside `<main>`, one shared set), the `<head>` title / description, words drawn inside svg figures.

## Header, menu and footer: ONE shared set (2026-11-25)

The header (`<header id="site-nav">`, its menu panels inside `<template>` included) and the footer (`<footer id="site-footer">`) are outside `<main>` and repeat on every page, so their texts are NOT stored per page: `site_texts.page` = `site-header` / `site-footer`, one row per different text, both languages in the row (the twin pages are lined up block for block by `SiteTextsImportCommand::twins()`). A block is found by the words the page had (`zip_value`), not by its place, because market pages differ in a few lines (contract entity, VAT line, contacts). `SiteTexts::chromeBlocks()` finds them (a line with an inline part — «… your <bdi>Sprints</bdi>» — is one whole text), `chromeRows()` keeps only the rows that were edited or trashed, so an untouched header / footer costs a served page nothing. One edit reaches every page that shows that text; a row in the trash removes it everywhere. Imported by the same `php artisan site:texts:import` (243 rows: header 106, footer 137; all 980 pages byte-identical before / after; live edit-and-revert proven on /en/pricing, /ar/about and a database-built case page). Still not from the database: words drawn inside svg figures, and an edit replaces a block as plain text (its inline styling is lost).

## The page title and description (2026-11-25)

Every page's `<title>` and `<meta name="description">` are rows of its own node: keys `head.title` / `head.description`, both languages in the row (980 rows, imported by the same command). An edited value replaces the title / description AND the Open Graph / Twitter copies that said the same words (`SiteTexts::head()`); a copy with its own words is left to its own row (next paragraph). A page never loses its title: an empty or trashed row changes nothing. JSON-LD is not rewritten. Keep the SEO limits when editing (title 25–65 characters, description 70–160). Proven: all 980 pages byte-identical before / after; /en/pricing title edited → live → put back.

The share texts are rows too: `head.share_title` (`og:title` + `twitter:title`), `head.share_description` (`og:description` + `twitter:description`) and `head.image_alt` (`og:image:alt`), 1,470 rows, both languages. When a share text and the title are both edited, the share text keeps its own words. The gold pencil on the header / footer of the public site opens these shared rows (`/admin/site-texts?col[page]=site-header|site-footer`, `ListEditLinksAction` → `header` / `footer`; without `site_texts.list` it falls back to Site settings).

## Texts come from their RELATED table where a record holds them (2026-11-25, owner: «all of the text must come from the related table»)

`php artisan site:texts:bind [--dry-run] [--table=]` points every page text that IS a record's own field at that field (`site_texts.source = {table}:{id}:{field}`) for every table the public site shows (`SiteTexts::sourceTables()` = `config/table-public-urls.php` + faqs, testimonials, careers_jobs, countries, site_metrics…). A text is bound only when its Arabic AND English equal ONE field of ONE record (a one-language text: 12 characters or more), so the page stays byte for byte the same; several records with the same words → the one whose slug ends the page's node, else left alone. From then on the record's edit in ITS dashboard page changes the public page (`AppServiceProvider` forgets the bound pages on every save / delete / restore of such a record). Run it again after any import or translation run: it only adds. First run: 4,395 texts bound (faqs, practices, job_roles, countries, squads, technologies, industries, cities, services…), all 980 pages identical, live proof: practice «Cybersecurity» renamed → /en/case-studies showed it → put back.

**What is NOT in any related table:** most page copy (about 119,000 texts) was written by the site generator and no table has a field with those words; those texts are rows of `site_texts` (edited in Site texts), not of a related table. Moving a group of them into its table (e.g. a job role's page sections into `job_roles`) = add the fields to that table, fill them from the page rows in both languages, then run `site:texts:bind`.

## The shell, the label attributes and the figure words (2026-11-25)

Also shared rows found by their words: `site-shell` (everything of `<body>` outside header / main / footer: skip link, language banner, mobile menu, contact bar, cookie bar — 106 rows), `site-labels` (the attributes `aria-label`, `placeholder`, `data-label`, `title`, `alt` — 1,565 rows; a trashed row never removes a label) and `site-figures` (words drawn inside svg figures — 224 rows). `SiteTexts::extras()` finds labels and figure words; they cost a served page nothing until one is edited. Where the Arabic and English pages do not line up one for one, a label is a one-language row. Still not rows: JSON-LD, and the data files the client-side tools load (`public/data/*.json`).

## Added 2026-11-25 (owner: the case-studies wording had to change on every copy of a text)

- **An edit keeps the block's unchanged inline markup** (`SiteTexts::merged()`): the pieces at the start and the end of the block whose words did not change stay as they were (a bold «Fig. 01», an icon, a link at the end), one element around the rest keeps its tag, only the changed words are written as plain escaped text. Markup that cannot be cut safely = the whole value as plain text.
- **The page's structured data follows an edited text**: a JSON-LD value (breadcrumb, page name / description, FAQ answer) that IS a text that was edited says the new words too, so a search engine reads what the visitor reads. The title and description rows (`head.*`) count as well.
- **A `<section id>` whose every text is in the trash goes whole** — never an empty frame or an empty table. Restoring one of its rows brings the section back.
- **Figure words**: a figure that holds smaller svg icons is read up to ITS closing tag, so the words drawn after an icon are shared `site-figures` rows too (key `{lang}.{crc32b of the words}`, `zip_value` = the words the page has).
- **Counts on the case-studies list** follow the table wherever the page says them (`CaseStudyCards::listCount`): «13 case studies», «دراسات الحالة الـ13», «13 دراسة حالة» (Arabic plural «7 دراسات حالة» for 3–10) — keep the count written as the number of cards in the page file.
- Tests: `SiteTextsTest::test_an_edited_text_keeps_the_unchanged_inline_markup_of_its_block`, `…test_a_section_with_every_text_in_the_trash_goes_whole_and_the_structured_data_follows_an_edit`.


## The Trust Center and the Client OS pages (2026-11-26, owner: «make them come from the database and controlled from the dashboard»)

Two page groups are NOT under `/en` / `/ar`: the Trust Center (`storage/site/trust`, 16 pages) and the Client OS tour (`storage/site/app`, 32 pages). Their English pages sit at the folder's root (`/trust/security`) and their Arabic pages under `{folder}/ar` (`/trust/ar/security`); the import used to read only `/en` + `/ar`, so they had no rows (only 8 rows made by hand for edits). Now:

- `SiteTextsImportCommand::FOLDERS` (`trust`, `app`) lists these folders; the same `php artisan site:texts:import [--only=/trust]` imports them. The row's `page` is the page's node as always (`trust-security-center`, `app-dashboard`), so serving, the «Site texts» list (`?col[page]=node`) and the gold pencil on the page need nothing new. A NEW such folder (`talent`, `mcp`, `status` are NOT imported yet) = add it to `FOLDERS`, hash every served page, import, hash again (identical), one live edit-and-revert.
- The two languages of a page are twinned by `twinAddress()` (`/trust/x` + `/trust/ar/x` → `@trust/x`, never mixed with the main site's own `/en/trust/x`).
- **A one-language row never shadows a hand-made row** (`withoutShadows()`): `{section}.{lang}.{n}` is served before `{section}.{n}`, so the import skips it when the two-language row of that block is already in the table — otherwise the page's old words would come back over an edit.
- The Client OS screens have no `<section id>` and their Arabic and English markup do not line up block for block, so almost all of their rows are one-language rows (`_.en.12`, `_.ar.12`): each language is edited on its own row.
- Imported 2026-11-26: 9,642 rows (trust 2,410 on 16 pages, app 6,908 on 32 pages, 324 shared label / figure words); all 1,147 served pages byte-identical before / after the import and after `site:texts:bind` (82 texts bound); live edit-and-revert on /trust/security, /trust/ar/security, /app/dashboard, /app/ar/dashboard. Test: `SiteTextsTest::test_the_folders_outside_the_language_prefix_are_imported_and_a_hand_made_row_is_never_shadowed`.

## An item with every text in the trash goes whole (2026-11-26)

When every text of a list item, table row, card or list is in the trash, `SiteTexts::wholeItems` removes the whole element (never an icon or bullet left with no words); an element that still shows a link, picture or input stays. A structured-data description that starts with an edited page description follows the edit and keeps its own ending. Tests: `SiteTextsTest`.

**A page served while the tables cannot be read is never cached (2026-11-27).** When the database cannot be reached the rewriters leave the page as its file says — the words BEFORE every dashboard edit (old sample figures included). `ShowGuestPageController` asks `ServedPage::dataReachable()` first and sends such an answer with `Cache-Control: no-store` and no ETag, so neither a browser nor the CDN keeps it (found when a burst of requests exhausted the database connections and the CDN kept the fallback copy of /proof/metrics for an hour). Test: `GuestPageCachingTest::test_a_page_served_while_the_database_is_unreachable_is_never_cached`.
