# Everything on the site is editable from the dashboard (owner rule 2026-12-02)

Owner: «أي حاجة في الموقع يفترض أقدر أزودها وأنقصها، ولو مش موجودة حطها، والأفضل دايماً إضافة جدول جديد» — examples given: our work, what we did, the blog.

1. Anything that repeats or changes on the site (services, industries, portfolio, process steps, clients, blog, FAQs, team…) must be addable, removable, hideable and orderable from the dashboard. If it is not, build it without waiting to be asked.
2. Prefer a **new table** over a JSON section inside a general «site texts» table: unique slug, publish switch, order, trash, versions, `<name>.*` permissions, safe delete that lists where it is used, sidebar entry, search, page pickers.
3. Steps: backup → additive migration → additive seed from the existing files (never overwrite) → wire the build to the table (files stay the fallback) → data check.
4. At the start of a new project, list everything that repeats on the site and say which has a table and which does not.
