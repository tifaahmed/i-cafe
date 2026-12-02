# EVERY DASHBOARD HAS AN ACTIVITY PAGE — what is happening on it (owner rule 2026-12-01)

Owner: «عايز مكان زياده اشوف السجل عموما عشان اعرف النشاط على لوحه التحكم»

Besides the log table and each record's own History, a dashboard has one page that answers at a glance **who did what, where and when**. It reads the activity log only (no second record of the same thing).

1. **Place:** its own sidebar page («Activity» / «النشاط»), admin-only by the full-log permission. Not statistics on the first page.
2. **Period:** today · 7 · 30 · 90 days.
3. **Numbers (each filters the page):** all actions, active people, deletions (red when any), publications, sign-ins.
4. **Actions per day** bars for periods longer than a day.
5. **Who:** people ranked, with a bar, what each did by kind and when last. **Where:** parts / tables ranked the same way. **What:** every kind of action with its count. Pressing any of them filters the page; pressing again removes it.
6. **Timeline** grouped by day, newest first: time, person, action (coloured), part, record (a link; a trashed one leads to the trash), address of the device, and the changed fields old → new, closed until opened. «Show more».
7. Every filter is in the address (`?period=&person=&target=&action=`) so a view can be shared. A clear-filters link.
8. Refreshes by itself (30 seconds or live), only while the tab is visible, can be switched off; plus a refresh button.
9. A link to the full log table (filters and Excel). If the numbers are counted from a capped number of rows, the page says so.
10. One time zone for every date; 12-hour times. Both languages, phone width with no sideways scroll.
