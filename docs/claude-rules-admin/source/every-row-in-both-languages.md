# EVERY ROW THAT IS FILLED IS FILLED IN BOTH LANGUAGES (owner rule 2026-11-25)

Owner: «If any row is filled with data, add the Arabic AND the English — not one language, the two must be added.»
(Seen on /admin/case-studies/19/edit: seven case studies were imported in English only and the Arabic boxes were empty.)

1. Any write that fills a translated field (`$translatable` json column, `{ar, en}`) — a seeder, an import command, a script, a migration
   that fills data, an AI step — writes BOTH languages in the same step. A source that has only one language is translated before the step
   is called done; the translation is reviewed (numbers, product names, no stray characters of another script).
2. Proof before saying «done»: `php artisan translations:fill {table} --dry-run` prints «missing Arabic: 0, missing English: 0» for every
   table that was written (the table counters «Missing Arabic / Missing English» show the same in the dashboard).
3. `php artisan translations:fill {table}` (the project AI translator, never overwrites) may do the first draft; when it is slow or
   rate-limited, the texts are translated directly and applied with History lines — never left one-language «for later».
4. Names that are the same in both languages (technology names: Python, Docker, Unreal Engine) are written into both languages.
5. A dashboard form still lets a person save one language while typing; the rule is about data that is put in, not about blocking a save.
