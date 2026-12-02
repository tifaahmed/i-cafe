# THE TWO SEARCHES OF THE DASHBOARD'S FIRST PAGE — every dashboard, every project (owner rule 2026-12-01)

Owner: «عامل جزئيه باحث جميله بحيث احط اى محتوى فى الموقع يجيلى هوا فين وبتفاصيل جميله، وباحث تانى عشان زراير القايمه … عشان اى موقع اعمله تانى هعوز انها تكون موجوده» · «لازم يطبق عندى او اى مشروع جديد»

Both are part of a dashboard from its first version. Order on the first page: content search, then the places search, then the shortcut cards. Reference implementation: Remote Pro Ai (`App\Support\DatabaseSearch`, `components/admin/dash/database-search.tsx`, `navigator-search.tsx`).

## 1. Content search — «where is this text?»

**Input and choices**
- One box; Arabic or English; at least 2 characters, at most 120. Runs by itself a moment after typing stops (about 450 ms for the dashboard, 700 ms with the public pages). No search button needed.
- «Where to search» is a row of buttons: dashboard and database · public pages · both. Pressing the active one searches again.
- «How the words sit in a word» is a row of buttons: anywhere · whole word · start of a word · end of a word · inside a word. Several may be picked; none or all four = anywhere. Each has a hint with an example («iso» vs «isolate» vs «CISO» vs «advisory»). A «word» is letters, digits and marks (Arabic diacritics included).
- Both choices are remembered in the browser.

**Summary (one panel per place)**
- «Found N times in R records of T tables» / «N times in P pages, as a whole word in W pages».
- Four number tiles (whole / start / end / inside), then the words the text was found in with their counts, coloured by kind (most frequent first, 12 at most). The counts are of every match even when the results are narrowed, and the panel says so.

**Database results**
- Only tables the person may list; every text column and every translated value (both languages). Secrets (password, token, hash, keys, IBAN…) are never searched or shown. Table and column names come from the registry / schema, never from the request; wildcard characters typed are literal.
- One card per table (name, shown / total), a few records each. A record shows: its title; each matching field with its language and the words around the match, the searched text marked; **Edit** (or show) button; **Open the link** when the record holds a web address.
- A record in the **trash** is found too, after the live ones, in a dashed red box: «In the trash», the delete day, «the public site does not show it», and **Open the trash**.
- A text that follows another record says so and offers **Edit it there**.
- A new table is searched by itself.

**Public page results**
- The visible text of the pages as a visitor reads them (no scripts, styles or hidden parts; a tag separates words but not punctuation). Pages sorted by number of matches, each a link that opens the page **at the text, highlighted**, with its count; «and N more pages».
- If the words are in pages but in no table, say plainly that they are built into the design.

**Safety**: read-only, permission of its own, rate limited, `no-store`, a failure shows a message and never an empty «no results».

## 2. Places search — «where do you want to work?»

- A large box (search icon) that finds **places, not data**: every dashboard page the person may open, plus its «add» and «trash» pages when they exist. Built from the same list the sidebar uses, so a new page appears by itself.
- Instant, in the browser, in **both languages**, typo tolerant, with synonyms for the words people really use.
- It understands sentences: filler words («عايز», «افتح», «وديني», «i want to», «show me») are dropped; add words («اضافه», «جديد», «new», «create») prefer the add page; trash words («سله», «محذوفات», «restore») prefer the trash page.
- Up to 6 results: icon in its colour, title, sidebar group, a plus / trash mark. ↑ ↓ Enter Escape; **«/» or Ctrl+K** focuses it. «No place matches. Try other words.»
- With AI configured: a sparkles button asks it, and it is asked by itself when nothing matches (from 3 characters, after a pause). It only picks among the person's own places (ids, titles, groups are sent — no data); answers are marked «Suggested by AI».

## 3. Done means
Tested in both languages: a text in a live record, in a trashed one, in a page only, each match kind, a person with few permissions (sees only their tables and places), a sentence like «عايز اضيف خدمة», the keyboard, and a phone width.
