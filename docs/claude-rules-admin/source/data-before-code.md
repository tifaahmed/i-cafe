# Data and config cache FIRST, code LAST (owner rule 2026-11-24, every project)

## Why
On 2026-11-24 the hero figures of the public site (`SiteMetricTiles`) went live for about 2 minutes with no figures: the new page code
was already being served while `site_metrics` was still empty, and the first seed wrote nothing because the cached config
(`bootstrap/cache/config.php`) was older than the new `config/site-metrics.php`. Code that reads data or config which is not there yet is
a visible outage. On this host a saved PHP file is live at once, so «deploying» happens the moment the file is written.

## The rule
For ANY change whose code reads new data, a new column, a new config file or a new env value, do the steps in THIS order:

1. **Schema + data first:** run the migration (additive), write the config file / env value, and fill the data (seeder or import).
2. **Refresh the caches:** `php artisan optimize` (config + routes + views) right after a config file or `.env` changes, BEFORE anything reads it.
3. **Check the data is really there:** read it back through the same code path the page will use (`config('…')` after the cache
   rebuild, a count of the rows), not by looking at the file. A seeder that reports DONE in 0 ms wrote nothing: stop and find out why.
4. **Code last:** only then save / switch on the code that reads it (the controller line that calls a new rewriter, the route, the
   menu item, the feature flag). Write the new class first if you like, but the ONE line that makes it live comes last.
5. **Verify live** right after, and keep the way back ready (revert that one line, or the flag).

Also: code that reads data must fail SAFE — with its data or config missing it leaves the page as it was (no match, no change), never
removes or blanks content. A rewriter that removes content on «no row» must only do so for rows that existed (soft-deleted), or only once
its table has been filled; write that case into its test.

## On a real deploy
Same order: `migrate --force` → seeders → `php artisan optimize` → check → then the code switch (or a deploy that ships the data step
before the code step). `docs/RUNBOOK.md` → Deploy steps follows this order.

## How to check you followed it
The session's PROGRESS line for the change says, in order: data filled (count) → cache rebuilt → data read back → code switched on → live check.
