# 10. Process rules

> Portable rule section extracted from the Remote Pro Ai `CLAUDE.md`. Adapt names and paths to the new project.

## 10. Process rules

- **New feature = everything together**: migration, model, factory, seeder, permissions, DTOs, Form Requests, Actions, controllers, Resource, route file, permissions (registered in config + seeded), pages + form, one test per controller. `make:feature` does this.
- **Tests are enforced** (`php artisan test`, ~90 with a generated feature): `tests/Architecture/StructureTest` (folder-per-model, invokable controllers, naming, actions extend a base + no HTTP, every `catch` logs, admin pages use `AdminLink`, forms use `useAdminForm` + `noValidate` + `rules` + the required star, files only via the trait/helper, dates only via the helper, validation-API controllers, **GuestSeoTest** for the whole public site) and `tests/Feature/Architecture/PermissionCoverageTest` (every `admin.*` route has its own registered `can:{models}.{verb}` + `auth` + `admin`, writes also `idempotent`). Register the permission before adding a route. Tests run with Vite disabled (`TestCase::setUp`).
- **Quality gate** — run before finishing: `composer check` = Pint (**writes** fixes — review the diff afterwards) + Larastan (level 6) + tests + `tsc` + ESLint. Tests use in-memory SQLite (never the dev MySQL `remote_pro_ai`). A **git pre-commit hook** (`.githooks/pre-commit`, enable once per clone: `composer run setup-hooks`) auto-formats staged PHP/TS, runs architecture tests, ESLint (0 warnings) and `tsc`.
- Vite builds to `public/bundle` (not `build`: that would shadow the `/build` page). After front-end changes run `npm run build` (or `npm run dev`).
- Legacy exemptions: the starter kit's `Auth/` and `Settings/` controllers and `Modules/Admin/resources/js/pages/{auth,settings}` predate §1 (single-action rule); new code must follow the rules above.
- Public site: edit `Modules/Guest/resources/js/site/**` and `Modules/Guest/resources/data/pages.json` (§9); rebuild with `npm run build:ssr`; `public/assets/js/main.js` is vanilla JS — regenerate `main.min.js` with `npx terser`. Inline `style` attributes are matched by a few CSS attribute selectors (`[style*="display:flex"]`), so keep both spellings in those selectors (SSR emits `display:flex`, client React `display: flex`).
- Keep answers to the user short; report outcomes faithfully (failed tests, skipped steps).
