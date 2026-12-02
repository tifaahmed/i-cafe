# 13. Admin language & layout (ar / en)

> Portable rule section extracted from the Remote Pro Ai `CLAUDE.md`. Adapt names and paths to the new project.

## 13. Admin language & layout (ar / en)

- **The dashboard frame never flips.** In Arabic too, the sidebar stays on the LEFT and the page on the RIGHT. `layouts/app/app-sidebar-layout.tsx` wraps the frame in `dir="ltr"` and gives only the sidebar content and the page (`AppContent`) `dir={dir}` (from `useLocale()`), so the text reads right-to-left while the layout stays put. Don't remove that wrapper, don't mirror the layout, and don't move the sidebar to `side="right"` — use logical CSS (`ms-/me-/text-start`) *inside* pages only. (`StructureTest` checks the wrapper.)
- **Everything the admin shows is translated in Arabic.** Every visible string goes through `t('English text')` (`useT()`): JSX text, `label` / `title` / `placeholder` / `aria-label` / `alt` / `description`, `window.confirm`, breadcrumb and sidebar titles (translated at render, so keep their literal English), toasts. Server messages use `__('English text')`. Each key must exist in `lang/en.json` AND `lang/ar.json`, and the Arabic value must really be Arabic. Validation text/field names live in `lang/{en,ar}/validation.php`. Never leave English in the Arabic file; brand names and example values are the only exceptions (allow-list in the test).
- `make:feature` already wraps its output in `t()` and adds the keys to both JSON files (Arabic = English placeholder) — translate those entries right after generating. `StructureTest` fails on any untranslated literal, missing key, English value in `lang/ar.json`, or `__('…')` without an Arabic entry.
