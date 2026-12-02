# No «demo», «example» or «illustrative» wording in what people read (owner rule 2026-11-30)

**Decision (owner, 2026-11-30):** never write the words «demo», «example» or «illustrative» anywhere a visitor, client, or dashboard user can read them: pages, headings, labels, buttons, notices, e-mails, PDFs, alt text, titles, meta descriptions, JSON-LD, `site_texts` values, lang files, seeded text. A case study, figure, quote or sample is presented as what it is: real and approved, or stated plainly as not yet measured.

**Why:** the owner's real case studies (CS-01…07, written client consent, 2026-11-25) were shown with «Illustrative engagement example» because a dossier label had been imported and never cleared. A visitor reading the word «example» or «demo» doubts that the work is real.

**How to apply:**
- Do not write those words in new text. Use a plain description of the work instead.
- A record's demo / sample flag is a data flag. Its visible label must be empty for every approved, real record.
- Search before finishing any content change: `grep -rni -E '\b(demo|example|illustrative)\b'` over the rendered pages and the lang files; fix every visible hit.
- Code identifiers (`DemoSeeder`, `demo.sqlite`, `/demo/...` routes, `is_demo` columns) are internal names and stay. The rule covers only text a person reads.
- Email placeholders in code and tests (`name@example.com`) are internal and stay.

**Known leftovers (to fix one by one, not in this rule's first commit):** about 700 visible hits across 343 stored public pages (e.g. «representative example», «(demo)», «early access · demo», «demo environments»), and dashboard lang strings such as «Demo data» / «Demo user». Each needs replacement wording from the owner, then both the stored page and `site_texts` are updated.

**Related:** [[remote-pro-ai-public-pages-follow-the-dashboard]] (the DB-first text rule), [[every-row-in-both-languages]] (both languages for any new text).
