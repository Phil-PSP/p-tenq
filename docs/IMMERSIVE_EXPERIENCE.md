# P-Tenq Immersive Experience 3.0

The upgrade builds on the existing P-Tenq application, published-content repository, Supabase access policies and provider adapters. The immersive routes are available for local review, but their public feature flags default to off until their content, media and provider setup are verified. Local draft preview enables them. The supplied upgrade brief and the earlier portfolio specification are the design baseline. The workspace did not contain a separate MASTER_SPECIFICATION.json.

The supplied logo PNGs remain local in ignored `private/draft-media/brand/` for owner review. They are served only in local draft preview through the allowlisted draft-media route. Public pages use a neutral text mark and `public/favicon.svg` until the artwork is approved.

| Experience | Route |
| --- | --- |
| Browser desktop and safe command explorer | `/os`, `/terminal` |
| Computing experiments and skills ecosystem | `/playground`, `/playground/[slug]`, `/technology-universe` |
| Portfolio sharing and interview presentation | `/card`, `/presentation`, `/recruiter` |
| Engagement | `/collaborate`, `/book-meeting`, `/guestbook`, `/newsletter` |
| Approved professional records | `/achievements`, `/roadmap` |

Open the command palette with Ctrl+K or Cmd+K. Its search request excludes unverified content, including local draft fixtures. Full search in the local draft preview continues to support the original review workflow.

The public homepage shows published projects, journey entries, journal posts and contact setup. Expertise and philosophy cards are derived from published verified entries. Extra immersive homepage sections are available in local draft preview and can be enabled after review. Project details can show a verified proposed or implemented architecture JSON record, changelog entries and approved screenshots. Link a `project-architecture` record with the project slug. Use that slug as the category for `project-changelog` entries and related gallery screenshots. Architecture entries accept an object with a `nodes` array and an `edges` array. Each node has an ID, layer, label and description. Each edge names source and destination node IDs and a public label.

The engineering journal adds reading mode, text scaling, syntax highlighting, bookmarks and adjacent article navigation. Give approved articles the same `series: Name` tag to group them. For an approved gallery comparison, tag both images `comparison:project-name`, then tag one `before` and the other `after`. The professional modes reuse approved publication sources. Current portfolio drafts appear only in the original local review surfaces.

See [configuration](FEATURE_FLAGS.md), [release prerequisites](KNOWN_LIMITATIONS.md) and [verification status](PROGRESS.md).
