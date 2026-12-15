# Visual audit

## Baseline

The initial optimized local draft build was captured before application changes. Edge opened 77 representative URLs across public content, canonical redirects, feature flags, admin setup, the client portal, APIs and discovery. The capture includes 16 desktops and 16 mobiles. Detail slugs are sampled because the CMS can add entries and locales after launch.

The homepage used a nearly viewport-height hero at 1440 px. On mobile, much of the artwork fell beneath the first viewport. Services and Industries used similar icon-led rectangles with few visual cues for different subjects. Solutions repeated the card treatment. Existing gallery buttons and zoom worked with approved images, while the CMS lacked focal coordinates, stored dimensions and attribution inputs. The original hero and section reveals used different durations and scroll reveals began fully transparent after intersection.

The original localized aliases redirected successfully. Anonymous admin pages redirected to sign-in and the export API returned 403. The client portal and private client file returned 404 with the portal disabled. The draft portrait route was intentionally visible in the local draft build. The anonymous production suite independently checks draft artwork exclusion.

## Composition changes

| Area | Change |
| --- | --- |
| Homepage | Digital Core with a reserved frame, tighter type and CTA grouping, discrete light treatment, and an editorial split around workflow problems and approaches |
| Services | A lead bento with a machinery concept, selected infrastructure art, and lighter supporting tiles |
| Solutions | Editorial list with a grouped, keyboard-operable engineering process and selective workflow illustration |
| Industries | Four credited sector photographs alongside two owner-supplied illustrative scenes, all served locally |
| Products and Work | A clearly labeled illustration on the Products index, CMS-approved covers, contained device frames and a no-autoplay screenshot strip where approved images exist |
| Case studies and Insights | Full-width covers where available, retained architecture explorer and reading controls, plus an editorial lead image on the Insights index |
| Company and founder | Compact editorial company hero, asymmetrical mission and vision, and portrait framing for approved founder media |
| Labs and Academy | Contextual artwork, with the existing Labs interactions, learning filters and credited Academy photograph |
| Quote, consultation and contact | Consistent form surfaces and sharper focus feedback with the existing progression and setup states |
| Recovery, admin, client and legal | Branded recovery illustration, admin image controls, and restrained existing operational and reading layouts |

Media rendering now shares `VisualImage`, `VisualFigure` and `ImageCredit`. `BusinessHome`, `BusinessPageHead`, `TopicGrid`, `Gallery`, `EntryCard`, the catch-all content page and the missing-page boundary consume those components or the shared visual registry. Nine owner-supplied scenes support AI, cloud, products, education, construction, hospitality, logistics, retail and professional services. The header uses a passive scroll update, Escape dismisses open navigation disclosures, and active indicators and reveals respect motion settings. The homepage has no continuous animation.

## Local evidence and approval

The ignored `.tooling/visual-audit/before` and `.tooling/visual-audit/after` folders contain paired screenshots and the per-route `audit.json`. They are local review material because some screenshots show private draft content. See the [performance comparison](PERFORMANCE_AUDIT.md), [accessibility audit](ACCESSIBILITY_AUDIT.md), [visual inventory](VISUAL_ASSET_MANIFEST.md) and [media workflow](MEDIA_GUIDELINES.md).

All 77 sampled route statuses and redirects matched the baseline. The updated capture has 32 paired desktop and mobile screens plus four light-theme screens. Five side-by-side pictures are in `.tooling/visual-audit/comparisons`, with baseline on the left. All nine owner-supplied images decoded on their intended routes in English, French and German. The responsive checks found no horizontal overflow in the 108 route, locale and width combinations.

Lint, type checking, 30 unit and integration tests, and both optimized builds passed. On the final preview, 43 browser cases passed in the parallel suite. The desktop Academy no-JavaScript flow hit the 30-second suite timeout and passed in a single-worker rerun. All four production release cases passed, including draft exclusions. The credential-pattern scan and `git diff --check` passed.

The feature branch is `feature/p-tenq-visual-experience`. For a future owner-approved release, prepare an audited source snapshot, apply the additive media migration on staging, verify real Storage upload, approval, hero selection and carousel publishing, then deploy the tested revision. Keep the prior verified deployment available for rollback. An application rollback can retain the additive columns and existing Storage objects.
