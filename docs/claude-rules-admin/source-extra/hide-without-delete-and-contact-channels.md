# Hide any row without deleting it, and contact channels in any number (owner rule 2026-12-02)

Owner: «I want to add any number of contact buttons — two phones, two e-mails; two GPS locations show two maps. Any content I can hide must not need deleting the line.»

1. **Hide without delete, everywhere.** A table has a «Shown / Published» switch. Every row inside a list (framework arrays and the text editor's lists) has a «Hidden from the site (not deleted)» switch (`hidden: true`); the hidden row stays in the dashboard, dimmed with a «hidden» word, and the site build leaves it out. The last row of a list can be hidden too.
2. **Contact channels are a table**: phones (E.164), e-mails, WhatsApp numbers, social buttons (platform + full https link) and places, any number of each, ordered, each hideable. The first of each kind is the «main» one used by forms, the header and WhatsApp links.
3. **A place with latitude and longitude shows its own map** on the contact page (lazy iframe, one per place, plus an «Open in maps» link); a place without coordinates shows only its address. The CSP allows only the map provider for frames.
4. Anything else that is shown as a list of items (branches, accounts, numbers…) follows the same shape: a table with any number of rows plus hide-without-delete.
