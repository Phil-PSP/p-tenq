# P-Tenq Immersive Experience 3.0

The upgrade builds on the existing P-Tenq application, credited homepage photograph, published-content repository, Supabase access policies and provider adapters. The supplied upgrade brief and the earlier portfolio specification are the design baseline. The workspace did not contain a separate MASTER_SPECIFICATION.json.

The original logo PNGs are in `public/brand`. The bold white mark appears in the navigation, footer and Command Centre. The dark-backed monogram appears on the business card and Technology Universe and provides the source for the 64-pixel favicon.

| Experience | Route |
| --- | --- |
| Browser desktop and safe command explorer | `/os`, `/terminal` |
| Computing experiments and skills ecosystem | `/playground`, `/playground/[slug]`, `/technology-universe` |
| Portfolio sharing and interview presentation | `/card`, `/presentation`, `/recruiter` |
| Engagement | `/collaborate`, `/book-meeting`, `/guestbook`, `/newsletter` |
| Approved professional records | `/achievements`, `/roadmap` |

Open the command palette with Ctrl+K or Cmd+K. Its search request excludes unverified content, including local draft fixtures. Full search in the local draft preview continues to support the original review workflow.

The homepage includes an editable section order, project strip, expertise cards, a technical workflow, published journey milestones, and links to the desktop and playground. Project details can show a verified proposed or implemented architecture JSON record, changelog entries and approved screenshots. Link a `project-architecture` record with the project slug. Use that slug as the category for `project-changelog` entries and related gallery screenshots. Architecture entries accept an object with a `nodes` array and an `edges` array. Each node has an ID, layer, label and description. Each edge names source and destination node IDs and a public label.

The engineering journal adds reading mode, text scaling, syntax highlighting, bookmarks and adjacent article navigation. Give approved articles the same `series: Name` tag to group them. For an approved gallery comparison, tag both images `comparison:project-name`, then tag one `before` and the other `after`. The professional modes reuse approved publication sources. Current portfolio drafts appear only in the original local review surfaces.

See [configuration](FEATURE_FLAGS.md), [release prerequisites](KNOWN_LIMITATIONS.md) and [verification status](PROGRESS.md).
