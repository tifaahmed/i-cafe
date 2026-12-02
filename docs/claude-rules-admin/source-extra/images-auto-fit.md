# EVERY UPLOADED PICTURE IS CONVERTED AND RESIZED BY ITSELF FOR SPEED (owner rule 2026-12-01, every dashboard)

Owner: «عايز يكون فيه رفع صور وكمان الصور لو اترفعت بصيغه غلط او بحجم كبير تنزل للحجم الصحيح عشان ناخد اعلى اداء»

1. Whatever raster format or size is uploaded is stored as WebP, at most 1920px, with smaller widths (480 / 960 / 1600) used with srcset; metadata dropped. SVG and files that are not really pictures are refused. The person never has to prepare a picture.

First written while building the HUGO dashboard (2026-12-01). Not yet implemented in this project.

2. **A picture is ALWAYS kept in several sizes, never one** (owner decision 2026-12-02, answering «is it right that an uploaded picture is shown in one size, or turned into a set for all sizes?» — the set is right): the biggest (≤1920px) plus smaller widths, so a phone downloads the small file and a desktop the big one.
3. **ONE shared component shows a library picture** — it writes `src` (the biggest), `srcset` with every width, `sizes` (default `100vw`; give the real layout width for pictures that are not full-width), the real `width`/`height` (no layout shift), `alt`/`title` in the page language, `loading="lazy"` unless it is the first picture on the page (`priority`: `fetchpriority="high"`, never lazy). Never write an `<img>` for a library picture by hand, and never use only the biggest file. A page that has a picture without `srcset` is a bug. HUGO: `src/components/MediaImage.tsx` (used by `PageHead`); Remote: the `<StoredImage>` component must do the same for every size the trait stores.
4. **Done means**: upload a big JPG → the files exist in every size, the page's HTML has the `srcset` with all widths, and a phone-width load fetches the small one (check the Network tab).
