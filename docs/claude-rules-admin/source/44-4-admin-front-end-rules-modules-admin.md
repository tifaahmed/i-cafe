# 4. Admin front-end rules (Modules/Admin/resources/js, TypeScript)

> Portable rule section extracted from the Remote Pro Ai `CLAUDE.md`. Adapt names and paths to the new project.

## 4. Admin front-end rules (Modules/Admin/resources/js, TypeScript)

### Front-end structure (where every kind of file goes — one place each)
```
Modules/Admin/resources/js/                 the whole TypeScript admin; the `@/` import alias points HERE
  admin.tsx                                 entry: Inertia app, resolves pages/{name}.tsx or pages/{name}/index.tsx
  pages/
    {models}/                               one folder per model, ONLY folders inside (no loose .tsx):
      index/index.tsx                       the list (table, filter bar, quick view, row buttons)
      show/index.tsx                        the show page (ShowLayout / tabs)
      trash/index.tsx + actions.tsx         the Trash list + its Restore / Delete-forever row buttons
      create/index.tsx + form.tsx + rules.ts   the create page, ITS OWN form, ITS OWN front validation
      edit/index.tsx + form.tsx + rules.ts     the edit page, ITS OWN form, ITS OWN front validation (+ edit-only helpers, e.g. contents.tsx)
      types/{model}.ts                      the row type the pages share (the Resource's shape)
    auth/ settings/ dashboard.tsx           single pages (starter kit): one file each
  components/
    admin/fields/{text,textarea,number,date,checkbox,select,password,file,image,rich-text}-field.tsx + use-field.ts + search-box.tsx
                                            THE inputs — one file per type (see "shared inputs"); pages place them, never raw inputs
    admin/*.tsx                             shared admin building blocks: data-table, filter-bar, form-field, form-layout, show, quick-view, bilingual-cell,
                                            rich-text-editor (+ rich-text-image), changes-dialog, submit-button, admin-link, stored-image, zoomable-image, can…
    admin/visits/                           the dashboard's visit charts
    ui/                                     the starter kit's shadcn primitives (never edited by hand)
    app-*.tsx nav-*.tsx …                   the app shell (sidebar, header, user menu)
  hooks/                                    use-admin-form, use-local-table, use-t, use-can, use-dates, use-persistent-state, use-sync-record…
  lib/                                      framework-free helpers: validate, datetime, table-store/query/images, fuzzy, html-text, editor-upload, activity-trail, cache-log…
  layouts/                                  app (sidebar / header), auth, settings layouts
  types/                                    shared TS types
Modules/Guest/resources/js/                 the PUBLIC site — separate, never imports from the admin and vice versa
  site.jsx  ssr.jsx  site/{Pages/{Ar,En},Layouts,Components,resolve-page.js}     (its `@/site/…` imports resolve here)
```
**Where does a new file go?** A page's own helper / type / component → inside THAT page's folder. Used by several pages of one model → `pages/{models}/types/` (types only). Used by several models → `components/admin/` (a widget) or `components/admin/fields/` (an input). Logic without JSX → `lib/` (pure) or `hooks/` (React). Never put a feature's file in `components/ui/`, never copy a field/widget into a page, never share a form or rules between create and edit. `tsc`, ESLint, Prettier and the pre-commit hook cover `Modules/Admin/resources/js`; the folder layout, the shared inputs, the bilingual table cells and the rendered-page files are enforced by `StructureTest`.

1. **Forms**: always `useAdminForm` (never Inertia `useForm`) and **`<SubmitButton form={form}>`** (never a bare `<Button type="submit">`). `useAdminForm` adds a per-form `_idempotency_key` (double-submit protection), flushes only the related page cache on success, and records the failed submit.
2. **The "i" popup**: when a submit fails, `SubmitButton` shows an **ⓘ icon**. Click → popup with two tabs: **Errors** (each field error; click one → the popup closes and the page scrolls to / focuses / highlights that input — inputs must have `id` or `name` equal to the error key) and **Advanced** (full copyable log: page, user agent, method/url/duration, payload with passwords/tokens redacted, validation errors, server message + error report + `request_id`, **`formState.missingFields` and a `trail` of the last events — page opened, edits, saves, popups, AI fills — from `lib/activity-trail.ts`; `trail('area:event', {…})` every new action that changes form data or sends a request, never a secret**; `docs/UI-RULES.md` §9) with a **Copy full log** button to send to the developer.
3. **Links**: always **`<AdminLink>`** (never Inertia `<Link>` in feature pages). **Every link — in every dashboard/admin page, no exception — starts loading its target the moment the pointer hovers it (and on touch/focus/press), so by the time the user clicks the page is already loaded and opens instantly.** Never add a link that navigates without this prefetch. Hovering/pressing a link silently loads the page in the background so the click is instant; visited pages are **cached in the browser for 1 hour** (no server call on reopen); pages are tagged by model (`/admin/lots/5` → tag `lots`).
4. **Cache invalidation is by tag**: a successful write flushes only the tags of the model in its URL (+ `dashboard`; extra via `useAdminForm(initial, { invalidates: ['bids'] })`). A page that shows another model's data declares it: `<AdminLink href=… tags={['bids']}>`. Auth/settings writes and logout flush everything (`router.flushAll()`). Tag = model plural kebab (same as the URL segment).
5. Flash `success`/`error` render via `FlashMessages` (already in the layout). Pages: `AppLayout` + breadcrumbs + `<Head>`. Use the kit's `components/ui/*`; don't edit them by hand.
6. Hardcoded admin URLs start with `/admin/…`; prefer Ziggy `route('admin.lots.show', id)`.
7. Don't import from `Modules/Guest/resources/js/site/`. Tailwind CSS is loaded by `admin.tsx`; for the public site see the **Tailwind-only CSS** rule in §9a (that rule wins over any older "never by the public site" wording).
