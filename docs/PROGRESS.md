# Implementation progress

## Unified public presentation — 28 December 2026

Retired the platform/interface selector and OS-dependent styles rather than leaving hidden or stored variants; retained the public graphite palette, responsive editorial hero, language, theme and motion preferences. The global WhatsApp launcher is now an icon-only circle positioned above the Netlify feedback badge, with a localized accessible name and the existing approved contact configuration. The feature branch includes regression coverage for navigation, slide synchronization, retired interface preferences and launcher clearance. Production remains gated on successful verification and owner approval.

## P-Tenq 4.0 recovery — 15 December 2026

The existing site reads 91 proposed English records in localhost. Review begins with AMPCOR 360 and UniSmartAssist. The owner-approved WhatsApp channel is available on the local enquiry pages. The recovery also keeps private content out of public search and indexing, removes empty public profile sections and reduces service-card spacing. See [the recovery audit](audits/PRODUCTION_RECOVERY_AUDIT.md), [content inventory](content/CONTENT_INVENTORY.md) and [test results](testing/TEST_RESULTS.md).

## Premium visual experience

The visual review is on `feature/p-tenq-visual-experience`. The baseline and updated site share the existing Next.js, localization, auth, publication and Supabase Storage paths. The upgrade adds the Digital Core hero, section compositions, licensed editorial photographs, a screenshot carousel, media attribution and crop controls, and an additive local database migration. Founder and software evidence await owner approval. See the [visual audit](VISUAL_AUDIT.md), [asset manifest](VISUAL_ASSET_MANIFEST.md) and [performance audit](PERFORMANCE_AUDIT.md).

## Enterprise completion pass — 15 December 2026

The local preview now includes private founder and product drafts. Approved brand artwork and reviewed legal text have publication paths in the CMS. Work filters and engineering catalog details are localized, and published product pages can show approved screenshots and linked solutions.

The Command Centre records confirmed consultation times separately from requested preferences and tracks requester acknowledgements. The client portal adds a project updates dashboard and restricts its rollout switch to the owner. Removing the last project assignment also removes that user’s organization membership.

## Enterprise technology brand migration — 14 December 2026

The `migration/p-tenq-enterprise` branch carries the existing working-tree changes and adds the customer-first homepage, company navigation, localized catalog pages and canonical aliases for portfolio and Labs bookmarks. The production site uses the existing verification boundary. The approved-content CMS is the source for public service scope, product details, founder claims, work and media.

The enterprise intake migration extends the contact inbox with transactional quote and consultation records, private supporting PDFs and CRM status history. The portal migration adds owner-managed organizations, assignments, project records, document policies and support threads. The portal stays behind the environment and database switches.

The [implementation plan](IMPLEMENTATION_PLAN.md), [migration plan](MIGRATION_PLAN.md), and [release checklist](RELEASE_CHECKLIST.md) describe the local deliverables and outstanding staging and owner approvals.

## Browser verification and draft artwork

Playwright generates synthetic branding in an ignored test directory. CI checks the optimized public build and the optimized draft preview separately. The release checks cover draft artwork, project detail routes, search and the sitemap. The preview checks exercise keyboard navigation and automated accessibility across Projects, a case study and the enquiry setup page.

Draft logos use the preview endpoint’s `private, no-store` response directly. The image optimizer accepts public editorial images and approved media paths. The build excludes private files and the Playwright artwork from the preview route’s deployment manifest.

The full optimized preview reported passes for all 38 scenarios. After the final artwork changes, the focused preview passed eight scenarios and the release build passed four. The final browser runs reused separately started Windows servers to avoid a Playwright server shutdown hang. Both build manifests excluded private and generated draft artwork. Live provider and manual screen reader checks still require staging.

## Motion and responsive polish — 13 December 2026

The homepage hero now enters with a short stagger, and its editorial sections reveal once as they scroll into view. The reveals use the existing lightweight Motion import and only run in full-motion mode; reduced and minimal settings keep the content still and visible. The mobile AI launcher is a 48px icon button within the device safe area, while public builds hide the launcher until an AI provider is configured. Local draft preview retains the setup-state dialog.

Verification: ESLint, TypeScript, 21 unit/integration tests, and the optimized build passed. Four focused Edge desktop and mobile browser scenarios passed against the optimized local preview, covering reduced-motion preferences and the assistant setup state. An initial run against the dev server timed out during navigation; rerunning against the optimized preview passed.

## Public content and release safety cleanup — 13 December 2026

The homepage now leads with published projects, journey entries, writing and contact setup. Static owner identity, location, role and social profile claims were removed from public metadata, shared navigation and profile fallbacks. The supplied logo PNGs moved out of `public/` into ignored `private/draft-media/brand/`; they are available only in local draft preview, while public pages use a neutral mark and text favicon. Immersive demonstrations and optional homepage sections default off publicly and remain available in local preview. Contact, legal-pending and error states now have English, French and German copy. Privacy and terms are omitted from the sitemap and marked noindex.

Verification after these changes: ESLint, TypeScript, 21 unit/integration tests, the optimized production build, and all 36 Edge desktop and mobile browser scenarios passed. The homepage and course catalog passed automated WCAG checks in both viewports. The tracked and untracked source scan found no supported credential patterns, and `git diff --check` passed.

The fresh production build returned 404 for draft logo endpoints, the old public logo path, disabled immersive routes and the vCard endpoint. The neutral favicon, homepage, contact setup page and legal-pending pages returned 200. Privacy and terms include noindex and are absent from the sitemap; public searches returned no owner draft content, and the unconfigured assistant returned 503. The supplied artwork is available only in local draft preview.

Three fresh Edge contexts against the optimized local build measured these medians:

| Local median | Desktop | Mobile |
| --- | ---: | ---: |
| Time to first byte | 24 ms | 20 ms |
| Largest contentful paint | 220 ms | 292 ms |
| Cumulative layout shift | 0.0017 | 0 |
| Encoded JavaScript | 167,294 B | 167,294 B |
| Resource transfer | 329,914 B | 362,389 B |

These local measurements do not replace deployed field performance. Live provider setup, owner content verification and deployment remain pending.

## Free courses and visual updates

The localized `/courses` catalog links to ten free courses and guides across four learning paths. Visitors can search by course or provider, filter by topic, and share the filtered URL. The homepage, Explore menu, Resources page, command palette and P-Tenq OS link to the catalog.

The production build, lint, type checks, 21 unit and integration tests, 36 Edge desktop and mobile scenarios, and six Firefox and WebKit checks passed. The course checks covered filtering with JavaScript disabled, automated accessibility, locale navigation and wallpaper persistence.

P-Tenq OS Settings offers two photographic backgrounds and remembers the selected wallpaper locally. The Workbench background also appears on the course page. The optimized photos are stored in `public/editorial/course-workbench.webp` and `public/editorial/server-rack.webp`. [Workbench by Daniil Komov](https://www.pexels.com/photo/modern-workspace-with-laptop-and-code-display-34804016/) [Server rack by Panumas Nikhomkhai](https://www.pexels.com/photo/close-up-of-a-blue-server-rack-in-datacenter-37730211/) [Pexels license](https://www.pexels.com/license/)

The built-in image generation tool created the decorative foregrounds. The optimized files preserve transparency.

- `public/editorial/learning-foreground.webp` adds an engineering notebook and microchip to the homepage learning section.
- `public/editorial/desktop-foreground.webp` adds a compact computer to the homepage desktop preview.

<details>
<summary>Foreground image prompts</summary>

**Engineering notebook**

> Use case: stylized-concept. Asset type: transparent foreground cutout for an engineering portfolio's free-course section. One open dark navy technical notebook with subtle unlettered linework, beside a single small cobalt-blue microchip resting against one corner of the book. Premium photorealistic 3D product photography, lightly textured charcoal covers, near-white paper, cobalt edge lighting from the right, realistic contact shadows only between objects. Three-quarter view, notebook angled slightly upward to the right. Group fills canvas with safe margin, low and wide aspect ratio around 4:3, visually legible on a deep navy website backdrop. The background and space around each object must be genuinely transparent with a clean alpha channel. No floor plane, no backdrop, no text, no logos, no watermarks, no floating decoration.

**Compact desktop**

> Use case: stylized-concept. Asset type: transparent hardware foreground for the P-Tenq portfolio's desktop workspace preview. A single compact fanless desktop computer, rectangular machined black aluminum with restrained blue edge lighting, one tiny front status light and two small unlabelled ports. Product photography in a three-quarter view from slightly above with a clean legible silhouette, realistic matte surfaces, width greater than height, centered with safe margins. True transparent background and clean alpha around the entire device. No floor, no scene, no cables, no screen, no branding, no lettering, no watermark.

</details>

## Immersive Experience 3.0

The upgrade retains the existing routes, credited photograph, database records and integration adapters. The `p-tenq-v3-baseline` local tag points to the verified source at `36a11b8`. The separate master specification named by the upgrade brief was absent from the workspace, so the earlier owner brief and current repository provided the baseline.

- The public routes now include the browser desktop, command terminal, nine experiments, technology universe, business card, presentation, collaboration, scheduling, achievements, roadmap, guestbook and newsletter. The homepage includes adjustable motion, an optional projected particle sphere, editorial sections, project navigation and new immersive entry points. Both supplied logo files are used across the site.
- Existing project detail and journal routes add case-study comparison and fullscreen views, approved architecture and release records, responsive images, reading controls, and code highlighting. New editorial records follow the existing content verification and publication rules.
- The additive migration adds flags, appearance preferences, collaboration details, moderated guestbook records, newsletter consent and delivery tracking. MFA-protected admin modules use the existing session and audit controls. The migration has been exercised with the original schema in local PostgreSQL tests. Application to a configured Supabase staging project remains pending.
- The optimized production build, ESLint, TypeScript, 21 unit/component/SQL tests and 30 Edge desktop and mobile browser scenarios passed. The final npm audit reported zero vulnerabilities.
- After adding the supplied logos and the initial-motion guard, the optimized build, lint, types and all 21 unit/component/SQL tests passed again. Six focused Edge checks passed on desktop and mobile, including homepage branding, the favicon, business card monogram and persisted motion.
- The full Chrome pass covered 30 desktop and mobile scenarios. The first Firefox and WebKit runs encountered timeout and timing-sensitive failures. Fourteen focused Firefox and WebKit reruns on the final build passed, covering all previously failing scenarios. The browser checks exercised the homepage and desktop at widths from 360 to 1920 pixels.
- [Immersive route and authoring guide](IMMERSIVE_EXPERIENCE.md), [feature configuration](FEATURE_FLAGS.md), [performance strategy](PERFORMANCE_STRATEGY.md), and [release blockers](KNOWN_LIMITATIONS.md) cover the upgrade.

### Immersive preview measurements

Each column reports the median from three fresh Edge contexts against a local optimized build. JavaScript bytes count encoded external JavaScript responses.

| Local median | Earlier desktop | Current desktop | Earlier mobile | Current mobile |
| --- | ---: | ---: | ---: | ---: |
| Time to first byte | 63 ms | 13 ms | 86 ms | 24 ms |
| Largest contentful paint | 440 ms | 260 ms | 596 ms | 472 ms |
| Cumulative layout shift | 0.0020 | 0.0020 | 0 | 0 |
| Encoded JavaScript | 263,118 B | 166,682 B | 261,980 B | 165,544 B |
| Resource transfer | 521,947 B | 340,082 B | 577,864 B | 361,754 B |

The latest three Lighthouse 13.8 mobile runs scored 66, 69 and 77 for performance and 100 for accessibility. LCP ranged from 1.92 to 2.48 s, meeting the 2.5 s target in all three runs. Total blocking time ranged from 1.02 to 3.78 s, and layout shift stayed below 0.006. The earlier checkpoint scored 79 and measured 2.98 s LCP in its recorded run. The current preview remains below the 90 performance target in the repeat runs.

Lighthouse recorded a 46 KB AVIF hero response and no speculative route requests on initial load. The earlier checkpoint transferred 107 KB for the same photograph and issued eight route requests. The local draft preview uses noindex and scored 69 for SEO. Production crawlability and field INP remain unverified.

The performance checkpoint passed the optimized build, TypeScript, ESLint, 21 unit and integration tests, all 30 Edge desktop and mobile scenarios, and eight focused Firefox and WebKit checks. The section reveal loaded on scroll and responded to live changes in system motion. Both AVIF and WebP image responses returned successfully.

## Portfolio 2.0 baseline

## Executive summary

P-Tenq 2.0 runs locally as a responsive public portfolio and a Supabase-backed application. Its server, database migration, release configuration and verification tools are in the workspace. The public preview shows 54 unverified editorial drafts so the owner can inspect the supplied content. Public deployment awaits provider setup, owner verification and release approval.

## Implementation by phase

| Phase | Result |
| --- | --- |
| 1. Workspace and foundation | Empty workspace audited, Next.js and TypeScript configured, lockfile generated and dependencies installed with npm ci. |
| 2. Brand and design system | Dark, light and system themes, responsive navigation and keyboard controls verified. Text wordmark used while awaiting approved artwork. |
| 3. Homepage | Editorial layout, credited hardware photograph, featured project previews, core capabilities, story, work links and contact actions. |
| 4. Public site | Route inventory in the architecture guide. Filtered and paginated projects, details, search and result highlights, lightbox, recruiter view, print and legal drafts. |
| 5. Database | Versioned PostgreSQL migration exercised locally through PGlite. Dedicated Supabase staging and production tests remain pending. |
| 6. Command Centre | Login, password recovery, TOTP enrollment and verification, content editors, drafts, scheduling, publishing, withdrawal, audit and revisions, media, CV, inbox and aggregate dashboards. Authenticated workflows require a configured Supabase instance for live verification. |
| 7. Integrations | GitHub sync, bounded and idempotent contact intake, Resend notification, controlled CV and resource downloads, RSS, Upstash limits and authorized cron. Provider end-to-end tests require credentials. |
| 8. AI | OpenAI or Vercel AI Gateway adapter, streamed responses and vetted source attribution, atomically reserved daily quotas and text search over published content. Live grounding, provider failures and adversarial evaluation await a configured provider. |
| 9. Localization and analytics | English, French and German routing, core interface, metadata and content fallback. Aggregate reporting uses recorded events. Secondary UI and legal copy still need translation and owner review. |
| 10. Hardening | Strict TypeScript, native accessible dialogs, Zod validation, RLS, cache invalidation, size limits, restrictive response headers, dependency audit, credential-pattern scanning and desktop/mobile browser verification. |
| 11. Deployment preparation | CI, Vercel config, admin setup, production gating and release/rollback notes. Automatic Vercel Git deployments are disabled. |

## Files and dependencies

- `src/app`, `src/components`, `src/i18n`, and `src/lib` contain routes, views, localized copy, validation and integrations.
- `supabase/migrations` contains the initial schema, functions, policies and buckets. `tests` covers validation, UI, migration invariants and browser workflows.
- `package-lock.json` records the installed graph. Main installed versions include Next.js 16.5.1, React 19.3.1, Supabase JS 2.120.0, AI SDK 6.0.347, Tailwind 4.3.5, next-intl 4.17.2, Sharp 0.35.6, Playwright 1.66.0 and Vitest 4.1.12.
- [Architecture and public and admin routes](ARCHITECTURE.md)
- [Provider configuration, environment variables, administrator and deployment setup](DEPLOYMENT.md)

## Verification

The local gates included `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`, `npm audit` and `node scripts/scan-tracked.mjs`. The npm audit found a Sharp advisory in the original install. After upgrading Sharp the npm advisory service reported zero vulnerabilities. The optimized Next.js build succeeded and produced the public, admin, feed and API route handlers. The production configuration checker correctly failed on the absent credentials.

Nine unit, component and integration tests passed, including PostgreSQL RLS, search isolation, publication constraints, revision tracking, protected Storage and atomic AI reservations. All 14 desktop and mobile browser checks passed against the optimized local build in 16.7 seconds. The homepage passed automated axe WCAG checks in both viewports. The browser suite covered navigation, the photograph and its credit, project filtering and sorting, search, locale and theme preferences, private route access and missing-page HTTP status. The homepage and editorial photograph returned HTTP 200.

## Performance

The measurement script ran three fresh Edge sessions per viewport on the optimized local build. Deployment Lighthouse and field INP are pending.

| Local median | Desktop | Mobile |
| --- | ---: | ---: |
| Time to first byte | 13 ms | 15 ms |
| Largest contentful paint | 192 ms | 188 ms |
| Cumulative layout shift | 0.0015 | 0 |
| Encoded hero | 106,750 B | 178,304 B |
| Resource transfer | 487,951 B | 550,518 B |

## Git checkpoints

The application and migration are in the local `2d39ca2` checkpoint on `development/p-tenq-v2`. A local `main` reference points to the application checkpoint. Verification and release preparation are in `93d2e92`, followed by the editorial photography update on the development branch. The repository has no remote configured.

## Release blockers and known limits

- The approved logo, favicon, portrait, project screenshots, gallery and workspace photographs, CV, and demo media remain pending. The public UniSmartAssist repository contained two copies of a logo and no project screenshots at review. Project cards show approved cover media when available.
- Professional dates and titles, graduation, credentials, project completion, repo and demo links, availability and owner-approved contact information require verification. Privacy and terms need owner review. No private owner contact details were published.
- Live Supabase SSR/auth/MFA, storage, Resend, Upstash, GitHub synchronization, configured scheduling and model-provider behavior were not verified against real accounts. Local storage and SQL authorization tests used Supabase-shaped PostgreSQL stubs. The preview is available at http://localhost:3000.
- The CMS uses shared editorial entries. Dedicated custom schemas for each proposed content entity, multi-image and video case-study layouts, an interactive architecture-diagram editor, syntax highlighting and visit-based production performance data are outside the current implementation. Article code copying and a table of contents are implemented. The AI reindex API checks the current generated search index; it does not run an index rebuild job.
- Release remains gated on credentials, verification of approved content and explicit public deployment approval.

## Editorial photography

The homepage uses Nenad Stojković’s photograph of a computer motherboard. The site stores an optimized WebP at `public/editorial/motherboard.webp`, crops the photograph to the layout, and links to the author and license in the image caption. An approved owner portrait takes precedence when available. [Source photograph](https://commons.wikimedia.org/wiki/File:Old_pc_motherboard_with_blue_neon_light.jpg) · [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)

## Public Services catalogue

The approved 12-service catalogue now renders publicly without Supabase configuration or CMS service entries. Its localized root pages and all 36 service detail routes return HTTP 200 in the optimized local production build. Each locale lists all 12 services; the sitemap includes every canonical service detail route. Browser checks found no supplied draft project concepts in public page text. A simulated unreachable Supabase endpoint also returned HTTP 200 for the Services page after optional reads failed.

The page includes search and category filters, original service SVGs, engineering principles, six business challenges, ten industries, the seven-step process, technology groups, 14 FAQs, and the scope configurator. Service cards reveal with a short stagger as visitors scroll, use a slow breathing glow on their icon, and respond to mouse movement with a small magnetic tilt. Hover and keyboard focus add a lift and illustration response. The effects honor the site's motion setting and reduced-motion preference; pointer movement is disabled on touch. Service detail metadata uses canonical localized paths. The layout and footer now tolerate failed optional CMS reads. Public read requests use a two-second timeout so optional provider failures return to the built-in content.

Verification: ESLint passed, TypeScript passed, all 30 unit tests passed, and the optimized production build passed. Edge browser checks passed for all 36 localized service details and the three catalogue pages. Dark/light desktop and mobile screenshots were captured in `test-results/services-public/`; the 390px mobile page has no horizontal overflow. A production E2E release check passed its brand/draft-artwork test and service publication/sitemap assertions, then failed an existing unrelated assertion because `/recruiter` returned 200 instead of the test expected 404. The build retains one existing warning about dynamic filesystem tracing in `src/lib/content/repository.ts`.

No database schema or production records were changed. The work is pushed to `origin/feature/services-redesign` and remains unmerged and undeployed.

### 2026-12-19 — Distinct real photography
Replaced repeated and decorative marketing photographs with 70 individually sourced Pexels photographs; each marketed service, solution, homepage photo and separate industry showcase has dedicated imagery. The source register is internal to the repository. Client and founder media publication gates are unchanged. Article fallback selection avoids duplicate covers in a listing and remains optional if no relevant approved cover exists. Added regression checks for unique placements and no photo-credit captions on the refreshed static imagery.

### 2026-12-20 — Owner-approved founder profile
A responsive, localized founder page was built and verified using the draft fixture before the owner-approved public identity, role and portrait were added. The public profile is a versioned fallback independent of optional CMS configuration; an approved CMS biography can still take precedence. The original owner-selected WebP is stored unchanged at `public/images/brand/founder-portrait.webp` (SHA-256 `117398bf8b0f6801e57f6278c8e497c1a9964b165ee0192c1cc8c9d00b1d2744`). The homepage, company overview, navigation, search and sitemap link the profile. Private CVs, projects, draft artwork, dates and other unapproved personal information retain their publication gates. Production builds use the public Netlify origin for canonical links. No database or contact configuration changes are required.

### 2026-12-20 — Expanded executive profile
Expanded the founder page into a responsive executive profile with a larger complete view of the original executive portrait, direct original-image viewing, localized section navigation, an extended background story, leadership principles, company direction, links to relevant solutions, and a collaboration guide. Existing CMS/draft gates and contact configuration are unchanged. The copy avoids unsupported qualifications, client names, invented metrics and attributed quotations. Public and preview browser regression checks cover all profile sections, the uncropped image treatment, navigation, linked solution routes, localized rendering, and draft exclusion.

The owner selected the sunset full-length portrait for the expanded founder story. It is stored unchanged at `public/images/brand/founder-full-portrait.webp` (1086 × 1448; SHA-256 `cd2d3cdbdcae6416254d2a19ce1debf1bdd621c22171a50792b55aa8c1391220`; no EXIF/GPS metadata). The executive portrait stays in the hero and the full-length portrait appears once in the story. The alternative supplied photo was not published. Both images use contain framing, with original-image links on the approved page.

## Customer-friendly detail visuals

- Removed decorative abstract shapes from public service and solution detail pages and catalogue fallbacks. Existing distinct licensed photographs remain in the heroes and cards.
- Added three-step practical examples with recognizable icons and potential business outcomes for all 24 solutions and 12 services. They are illustrative scenarios, not client claims. New example text is English with an explicit French/German language notice.
- Only show interactive demos on directly matching solution routes; removed the generic repeated architecture graphic from detail pages. Existing technical capabilities and deliverables remain.
- Added asset/coverage unit tests and desktop/mobile end-to-end checks.

### Mobile Solutions navigation hotfix
- Separated the mobile catalogue from desktop mega-menu layout, using full-width native disclosure rows, one open category at a time, and the drawer's single scroll surface.
- Kept the all-solutions and solution-finder links immediately accessible; category links close the drawer and navigate normally. The desktop mega-menu and all unrelated business modules are unchanged.
- Added production browser regression coverage at 320px, 390px and 1024px for tap targets, overflow, category switching, navigation, collapse/reset and focus restoration.
### Market-readiness development checkpoint

- Expanded existing authenticated Command Centre and client dashboard using real authorized records, exact lead and ticket counts and bounded actionable lists; no new migrations or changes to private access policy.
- Added public product demonstrations and an explicitly labelled public prototype, ten industry application guides, downloadable HTML company profile (printable to PDF), three original practical resource guides, support centre, and Academy knowledge checks.
- Public planning estimator uses explicit person-day assumptions and optional user-entered rates. It does not call a model, create a binding price or submit an enquiry without the existing validated quote flow. This lightweight public estimator is available independently of the experimental estimator flag.
- New English-only guide content uses English canonical metadata and explicit fallback notices on French/German routes; existing translated content and private/draft restrictions remain.
- Weekly/on-demand public website health workflow records synthetic Chromium metrics and automated accessibility findings, with no user tracking or paid monitoring service. It consumes existing GitHub Actions minutes when enabled.
- No domain registration, paid resource, private client activation, production database change or live payment integration. Review the new editorial content before publication; run GitHub browser checks and Netlify preview before an explicitly approved release.

### Customer lifecycle and commercial desk

- Added owner/MFA-only private quotation workflow with itemized pricing in integer minor units, server/database-calculated totals, validity dates, optimistic versions and controlled recorded decisions. Branded print/PDF view never becomes public.
- Recorded acceptance marks the associated lead Won and enables transactional repeat-safe project onboarding; private projects are created without granting access, sending mail, creating invoices or accepting money.
- Added quotation counts and commercial desk with real invoice amounts by currency and manually recorded status. Existing visitor workflows and portal gates are unchanged.
- Added isolated migration, authorization/transition and conversion assertions, component checks, public-browser privacy regression checks, and operating/release guidance in CUSTOMER_LIFECYCLE.md. No hosted migration or payment activation.
