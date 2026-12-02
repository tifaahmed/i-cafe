---
name: page-performance
description: Use when creating or changing any public (guest/marketing) page, when asked to raise Lighthouse / PageSpeed / Core Web Vitals scores, fix slow pages, images, CSS size, accessibility/SEO/best-practices scores, or when starting a new project that must score Performance 90+ and A11y/BP/SEO 100. Portable checklist of what worked and what did not (Laravel + Inertia/React SSR + Tailwind, but the ideas apply anywhere).
---

# Page performance — ideas that raised Lighthouse, and how to measure honestly

Targets used here: Performance > 90 on mobile AND desktop, Accessibility / Best Practices / SEO = 100 on every page (SEO < 100 only for deliberate `noindex` pages such as login/member/404).
Project-specific details: `docs/PERFORMANCE-RULES.md`. This file is the portable summary — copy it (and that doc) to another project.

## 1. Build every new page with these from day one
1. **Server-render the whole page, ship (almost) no JS framework to the browser.** Public pages = SSR HTML + one small vanilla `main.js`; no React hydration, no `useState/useEffect` on public pages. If the host cannot run Node, **pre-render to static HTML** at deploy time (`php artisan site:prerender` → snapshots served by middleware when they match the deployed build hash) — without it production fell back to React and mobile scored 29–65.
2. **Critical CSS inline, the rest non-blocking.** Per-page first-screen rules inlined in `<head>`; the full stylesheet loads after first paint. Regenerate (`scripts/critical-css.mjs`) after any CSS/markup change.
3. **Fonts self-hosted**, `font-display: optional`, only the first-screen files preloaded → no third-party round trip, CLS 0.
4. **`content-visibility: auto`** on every section after the first and on the footer (text stays in the HTML for crawlers/AI).
5. **No session/cookie/CSRF on public routes** so the response is cacheable and identical for everyone.
6. **Caching:** HTML `public, max-age=60, stale-while-revalidate=86400` + ETag + server page cache invalidated on content edit; static assets 24 h, fonts and hashed bundles `immutable` 1 year; gzip/brotli on text. Version non-hashed assets with `?v=<mtime>`.
7. **Late-appearing UI must not become the LCP/CLS culprit:** delay cookie bars / popups / chat tabs until after `load` (we delayed the cookie bar 3.5 s — it had been the LCP element on the home page).
8. **Images:** every `<img>` has real `alt`, `title`, `width` + `height`; lazy-load below the fold; the LCP image is NOT lazy and is preloaded; provide several sizes (`srcset` + `sizes`, webp/avif) so phones never download the desktop file; uploads go through the project's storage helper.
9. **Utility-first CSS only (Tailwind), purged:** no hand-written rules, no giant legacy stylesheet loaded next to the utility build. Finish a migration — two stylesheets at once (here 321 KB legacy + 515 KB utilities) is the biggest avoidable weight.

## 2. Accessibility = 100 checklist (cheap, repeat offenders)
- Icon-only links/buttons and listboxes: `aria-label` (and a label that *starts with* the visible text, "label-content-name-mismatch").
- Decorative inline icons/spans: `aria-hidden="true"` (and `role="presentation"`); never put non-`dt/dd` children inside a `<dl>`; `<li>` only inside `ul/ol`.
- Colour contrast ≥ 4.5:1 on small text — check inputs/selects, copy buttons, gold-on-white; a legacy CSS rule can beat a utility class (use `!` important variant or fix the source token).
- Small tap targets: pad links (e.g. footer legal links `py-[3px] -my-[3px]` keeps the layout identical).
- One `<h1>`, no skipped heading levels, `<html lang dir>`, landmarks, `<main id>`, skip link.

## 3. Best Practices / SEO = 100
- Never mixed content, no console errors (log client errors to your own endpoint instead), correct image aspect ratios, HTTPS-only assets.
- SEO: unique title (25–65) and description (70–160) per page, canonical, hreflang, sitemap/robots, structured data matching visible content, descriptive link text. `noindex` pages legitimately score 69 — expected, not a bug.

## 4. How to MEASURE (most "regressions" were measurement mistakes)
- Measure the **production build served like production**: `npm run build`, SSR/prerender on, **gzip + cache headers** (use a small proxy that adds them if you test locally), NOT the dev server / `public/hot` / `php -S` (serves CSS as HTML → unstyled pages). Dev w/o gzip scored 33; same page with SSR+gzip 91.
- Run **one page at a time** (`--max-wait`, no parallel runs: P=2 turned a real 91-95 into 69). Mobile score on a laptop under load swings ±8 — repeat 3x and take the median before "fixing" anything; check the machine load first.
- Lighthouse writes its Chrome profile dirs into the **current directory** — run it from a scratch folder, never the project root (it once polluted the repo and broke the Vite build).
- Headless Chrome without GPU = software rasterisation: RasterTask can dominate (~1.1 s) and sets a floor around 82-91 on heavy pages regardless of HTML/CSS size. Confirm on a real phone / PageSpeed Insights with an API key (the keyless quota is exhausted quickly).
- Tests/CI must not wipe real build artefacts (a test that emptied `storage/app/prerendered` and rewrote the Vite manifest silently invalidated all snapshots) — give tests a temp dir.
- Never `pkill -f <pattern>` from the agent's shell (it kills the shell itself); kill by PID.

- **Gate every Lighthouse run on the machine's CPU:** print `lhr.environment.benchmarkIndex` with each score and discard runs below ~900 (healthy desktop >1000; a competing build on the same host dropped it to ~300 and turned 96-98 scores into 65-70 with TBT 3-4 s on an unchanged build). Also check `uptime`/`ps` for foreign processes before measuring and never compete with your own test suites.

## 5. Hypotheses that did NOT move the score here (don't redo blindly)
- Shrinking HTML (long class strings) and splitting the CSS per page: A/B over 4 alternating rounds showed no difference once above ~80 on mobile.
- Reduced-motion / removing the "alive" animations: no effect on score (they are `motion-safe:` transform/opacity only).
Measure first; only act on the audit that names the cost (LCP element, render-blocking request, TBT long task, CLS source).

## 6. Workflow for a new page
1. Create it with the project generator (SEO-complete), stateless, utility CSS only.
2. Add images with sizes + dimensions; text-only above the fold if possible.
3. `npm run build && npm run build:ssr` → prerender/SSR → serve with gzip+cache → Lighthouse mobile+desktop for that page → fix the named audit → repeat.
4. Re-run critical CSS; run the guest SEO test suite.

## 7. Predictive prefetching & browser cache for page navigation (portable summary)
If the project has a full rule (`docs/PERFORMANCE-RULES.md`), THAT is authoritative — read it and follow it; this is only the reusable outline. **First inspect the project's existing navigation / prefetch / cache code and extend it: one implementation only — never a second cache, a duplicating service worker or a new dependency.** Measure LCP, INP and navigation time before and after.
- **One source of truth per concern:** the server app cache knows when content changed; **HTTP headers (decided only server-side) define freshness**; the browser HTTP cache stores bytes; the JS memory cache (optional, LRU) never invents a TTL — an entry lives exactly as long as its response's headers allow (cap 1 h). On any disagreement the server's headers win; missing/unknown headers = "no cache".
- **Explicit cache classes per page** (of the cached SHELL, not of live data), declared in ONE config map, resolved server-side and sent as `X-Cache-Class`; **HTML stays `private`** when a CDN in front can cache `public` pages and serve them to prefetches (staff/editors get `no-cache`): **static** (editor-changed text: `max-age` 1 h + long `stale-while-revalidate`), **public dynamic** (DB-driven catalogs: `max-age` ~60 s + SWR ~1 h), **volatile** (live numbers) → use the **hybrid model** below. Never-cacheable (excluded, not a class): auth, member/account, checkout/payment, forms, admin, anything with `Set-Cookie`/`no-store`/`private`.
- **Prefetch** on hover and keyboard focus (touchstart on touch) after 100–150 ms (cancel if the pointer leaves first). Only same-origin, safe GET, public pages; never auth, member, admin, checkout, forms, downloads, external or `target=_blank` links.
- **Prioritise, don't blanket-abort:** one queue; click > hovered > earlier hovered > other speculative. Promote/reuse a URL already queued or in flight (never two requests per key); max 2 speculative at once; keep a previous hover's request once it started; abort only an unstarted-response, lowest-priority speculative one when slots are full and a higher-priority item waits. Skip all prefetching offline, with Save-Data or on 2g.
- **Cache key** = method + full URL (query included) + locale + dependency versions. SWR: fresh → no request; stale within window → show now, revalidate in background (conditional request, update in place); expired → wait for the network. Volatile data is never shown stale as fresh.
- **Targeted invalidation, not global:** each response lists the data tokens it depends on (`page:{slug}`, `settings`, `catalog`, `record:{id}`); the server keeps a version per token; the client marks only entries whose tokens changed as *stale* (revalidate with ETag → usually a 304) instead of evicting. Only a new deploy invalidates everything.
- **Always fast on failure:** failed/skipped prefetch → normal navigation; cache storage unavailable → memory only → no cache; swap error or 8 s ceiling → full page load; a prefetch with no response headers after 1.5 s when clicked → hand over to native navigation; one flag disables the whole layer. Nothing here may block first paint, LCP or INP.
- **Security:** the cache never replaces server authorization or validation; prefetch has no side effects (must not count visits or change state); cached HTML contains no private data.
- **Tests:** expiry per class, SWR refresh, targeted invalidation, headers-win, duplicates, hover priority, started prefetches kept / unstarted aborted, click-during-prefetch, never-cached cases, offline/save-data, every degradation path, back/forward.
- **Hybrid model for pages with live data (e.g. an open auction):** cache/prefetch only the stable **shell** (HTML, images, descriptions, seller info) like a dynamic page; cached data is never current or authoritative — live values (highest bid/price, bid count, remaining time, status, winner) are **never written into the cached HTML at all — no last-known value, not in text, attributes, meta, noscript or JSON-LD** — each shows a translated loading placeholder ("Loading current bid…", aria-busy, reserved height) until the live endpoint confirms, then renders normally; structured data carries only stable facts (no current price/availability/bid count/time left); static SEO metadata and stable descriptions stay in the cached HTML, and are loaded independently from a dedicated no-store, cookie-less API endpoint plus the project's real-time channel (e.g. Laravel Reverb, a *public* channel with only public data). Real-time: start with **polling** (visibility-aware, back-off + jitter, short server-side snapshot cache of the endpoint); WebSockets (e.g. Reverb) only as an optional upgrade behind a feature flag when the host can run them. Fallbacks: polling with back-off when the socket is down; re-sync immediately on `visibilitychange`/`online`/`pageshow`; countdown from server `closes_at` + `server_now`, never a cached remaining time. Each live block has loading / live / reconnecting-stale / error states and the shell renders without waiting for them. The server alone validates bids and decides status; a stale page can only get a rejected bid. A status transition (open/close/extend/settle/winner) bumps the affected dependency tokens, a bid does not. Prefetch warms the shell only (no socket, no polling, no live call). One subscription + one timer per record per tab; navigation away unsubscribes, clears timers, aborts requests, removes listeners.
- **Pitfalls found:** keep ONE prefetcher (a native `<link rel=prefetch>` next to a JS warm-up doubled every request); background revalidations/prefetches must carry a header the visit counter ignores; targeted invalidation = versioned cache keys per content token, not a global flush.

## 9. Gates that caught real bugs on the final verification (run them before any sync/deploy)
- **A "successful" build can ship without its critical CSS**: a slow host made the critical-CSS pass hit its time cap and the build still finished (0 inlined pages, ~900 render-blocking failures). Always assert `grep -c 'id="rp-critical"' dist/<page>` > 0 / the budgets suite before syncing; raise the pass timeouts on a slow machine and use a worker pool instead of batches.
- **Shared-cacheable HTML must carry no `Set-Cookie`** (and no `Vary: X-Inertia`): check `curl -D- <page>`; remove session/CSRF/Inertia middleware from the public catch-all routes and keep a regression test.
- **CSP:** after any change to an inline script/style, check every inline script/style hash against the response `Content-Security-Policy` header of the real server (not only the generated `_headers` file).
- **Render the pages you edited**: a Blade inline `@php(...)` placed before a later `@php … @endphp` block made every admin page return 500 although the template compiled; and an SVG with its `xmlns` stripped (for inlining) is not a valid `<img src>` (placeholder image shown on every login) — use a standalone SVG for `<img>`.
- **Audit harnesses must boot the lazy bundles** (dispatch `scroll`, wait for the ready flag) before checking things the JS adds (focusable scroll rails); otherwise lazy loading looks like an accessibility regression.
- **Gate Lighthouse on CPU** (see §4) and use interleaved old-vs-new runs only as relative evidence.
