# Architecture

The enterprise site uses localized business routes for services, solutions, industries, products, work, company, insights, FAQ and project discovery. The portfolio now lives under the founder page and Labs. Legacy paths redirect to the new canonical pages. The existing Next.js application, public repository and admin CMS power the new routes.

The enterprise migrations add transactional quote and consultation intake, a private CRM workflow, and an owner-managed client portal. Public enquiries use the existing notification and abuse controls. The portal has separate row-level access policies, project assignments and private file downloads. [Database design](DATABASE_DESIGN.md) [Client portal](CLIENT_PORTAL.md)

P-Tenq uses the Next.js App Router with TypeScript, Tailwind CSS, local fonts and a small set of reusable components, including a Radix Slot-based button. Server Components handle portfolio rendering. Client boundaries handle navigation, theme selection, gallery viewing, form validation, charts, analytics preferences and chat. The next-intl proxy uses English at the root and locale prefixes for French and German. Localized entries match by kind and slug, with English fallback indicated where content lists are shown.

## Routes

| Area | Routes |
| --- | --- |
| Identity | `/`, `/about`, `/journey`, `/experience`, `/education`, `/leadership`, `/skills`, `/certifications`, `/philosophy`, `/beyond-the-screen` |
| Portfolio | `/projects`, `/projects/[slug]`, `/case-studies`, `/open-source`, `/now`, `/services` |
| Technical writing and assets | `/labs`, `/labs/[slug]`, `/journal`, `/journal/[slug]`, `/gallery`, `/workspace`, `/resources` |
| Visitor workflows | `/resume`, `/recruiter`, `/contact`, `/search`, `/privacy`, `/terms` |
| Discovery | `/feed.xml`, `/robots.txt`, `/sitemap.xml` |
| Admin access | `/admin`, `/admin/login`, `/admin/mfa`, `/admin/reset-password` |
| Content management | `/admin/profile`, `/admin/homepage`, `/admin/projects`, `/admin/experience`, `/admin/education`, `/admin/leadership`, `/admin/skills`, `/admin/certifications`, `/admin/services`, `/admin/labs`, `/admin/journal`, `/admin/gallery`, `/admin/workspace`, `/admin/now`, `/admin/resources`, `/admin/philosophy`, `/admin/beyond-the-screen` |
| Administration | `/admin/media`, `/admin/resume`, `/admin/messages`, `/admin/github`, `/admin/analytics`, `/admin/ai`, `/admin/translations`, `/admin/navigation`, `/admin/seo`, `/admin/settings`, `/admin/audit-logs` |
| Editor | Content modules support `/new` and `/[id]/edit`, including `/admin/projects/new` and `/admin/projects/[id]/edit`. |

The public API serves health, contact, search, chat, approved media, resume and resource downloads, and aggregate analytics events. Admin endpoints handle publication, media upload and preview, GitHub sync, published index diagnostics, and approved export. Cron and Auth callbacks have dedicated handlers in the API router.

See [the immersive route guide](IMMERSIVE_EXPERIENCE.md) for the additional public and administrator workflows in 3.0.

## Persistence and publication

The migration uses one typed, localized `content_entries` editorial table with a kind, slug and locale key. Media, contacts, administrator membership, resume versions, GitHub metadata, audits, revisions and day-level metrics use dedicated tables. Database types are maintained alongside the migration. A generated full-text vector and partial GIN index reflect publication and withdrawal automatically. The public repository tags cached published collections for invalidation and independently filters verified published rows. The database repeats the filter in RLS.

The Command Centre validates edits before saving and checks the stored version on mutation. Saving a published entry requires withdrawal. Updating or deleting writes a database revision, and material mutations create audit rows within the same transaction. Scheduled entries require verification, eligible media and a future UTC date. The cron handler processes due drafts and analytics retention. Preset and custom date filters display recorded aggregate results.

## Access and integrations

- Supabase Auth creates the cookie-backed session. On each privileged request the app checks the user, active membership and AAL2. Write policies repeat the membership and assurance requirements. Owner provisioning is out of band. [Supabase SSR](https://supabase.com/docs/guides/auth/server-side/creating-a-client?queryGroups=framework&framework=nextjs) [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)
- Use private Storage buckets for draft assets, approved images, resume PDFs and resources. Approved images use an owner-approved metadata record and a read policy, and private PDFs leave storage only through controlled download endpoints. Uploads cap size, decode and re-encode still images, strip image metadata, and check PDF signatures. Public CV and resource downloads are attachments.
- Contact intake uses Zod, a honeypot, Upstash limits and a database idempotency key. Resend sends a reference-only message; the actual enquiry remains in the admin inbox. GitHub sync checks the fixed owner, a selected repository, and its actual public visibility before exposing metadata.
- AI retrieves only vetted public content through the anonymous role and streams via the Vercel AI SDK with OpenAI or Gateway. It has no use of private tables or tools, uses URL attribution from retrieved records, and bounds input, output and per-minute requests. PostgreSQL reserves cost and request counts atomically. Costs are conservative configured reservations, rather than provider invoices. Provider and usage controls are configured via environment. [AI SDK streaming](https://ai-sdk.dev/docs/reference/ai-sdk-core/stream-text)
- Web page and link analytics are opt-in and use aggregate counters. The current implementation also counts completed server-side contacts, downloads and AI requests while analytics is enabled. Counters exclude user identifiers and raw IP addresses.
