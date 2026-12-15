# Content inventory

The owner’s directive supplies 91 proposed English records. The complete inventory includes the route, content kind, slug, title, database ID, publication state, media and translation status. It lives alongside the owner material in [the private inventory](../../private/editorial/p-tenq-recovery-inventory.csv). Database IDs are pending until development import.

| Group | Proposed records | Review route |
| --- | ---: | --- |
| Homepage and page introductions | 16 | `/`, `/company`, `/courses`, enquiry pages |
| Services | 8 | `/services` |
| Solutions | 9 | `/solutions` |
| Industries | 7 | `/industries` |
| Products | 6 | `/products` |
| Case studies | 6 | `/work` |
| Insights | 3 | `/insights` |
| Founder profile | 1 | `/company/founder` |
| Experience, education, leadership and skills | 14 | `/recruiter` |
| Philosophy | 1 | `/company/philosophy` |
| Labs | 6 | `/labs` |
| FAQ | 14 | `/faq` |

The supplied content is in `private/editorial/p-tenq-recovery.json`. Earlier proposals are preserved in `private/editorial/portfolio-drafts.json`. The tracked development fixture uses synthetic examples. Local preview can read the proposals immediately. After an isolated Supabase instance is configured, run `npm.cmd run seed:drafts -- --dry-run` and then `npm.cmd run seed:drafts -- --development-database`. The importer uses the existing kind, slug and locale key and preserves matching rows. Use the Command Centre to review an individual record and mark it verified before publishing it.

French and German navigation and interface copy use the existing localization system. New editorial records are English and need reviewed translations before localized indexing.
