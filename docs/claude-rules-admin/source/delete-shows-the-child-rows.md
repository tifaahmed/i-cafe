# DELETING A RECORD SHOWS ITS CHILD ROWS AND LETS YOU CHOOSE (owner rule 2026-11-25, every table, every dashboard)

Owner: «When I delete or permanently delete a row of a parent table (case-studies → case-study-metrics), show me in the popup the related
rows of each child table and the option to delete them or not — even if there are many child tables, show them all.»

1. The delete popup (`DeleteRowButton`, the ONE delete dialog) loads, when it opens, every child table of the record — the model's
   `$dependents` relations (DeletesDependents) — with the number of related rows and the first rows (each a link to its page).
2. For each child table the person chooses:
   - Move to trash: «move them to the trash too» or «keep them»;
   - Delete permanently: «delete them for good too» or «keep them» (their link to the parent is emptied). A child whose link column is
     required cannot live without its parent: that table is shown as «deleted with it», with no choice.
3. The choices travel with the delete request (`children[relation]=delete|keep`); the server accepts only the record's own dependent
   relations. With no choice sent the behaviour is today's (trash keeps the children; delete-for-good deletes them).
4. Every child row moved or deleted gets its own History line, as the person who deleted the parent.
5. A NEW table needs nothing: its model's `$dependents` list is the source.
