# P-Tenq enterprise migration delivery

## Implementation

The `migration/p-tenq-enterprise` branch carries the previous working tree and extends the existing Next.js and Supabase application. P-Tenq now leads with engineering services, business challenges and project discovery. The founder portfolio, technical writing, admin CMS, GitHub integration, existing enquiries, learning catalog and Labs experiences still use the original application.

The original architecture uses localized App Router pages, a shared editorial repository, Supabase Auth and MFA, private Storage, Upstash, Resend and the AI SDK. The migration keeps these integrations and adds two SQL migrations. The enterprise intake migration reuses the inbox and adds quotes, consultation status, attachments, lead management and audit history. The portal migration adds organizations, members, assignments, project records, support threads and isolated Storage.

## Routes

| Area | Canonical routes |
| --- | --- |
| Business catalog | `/services`, `/solutions`, `/industries` and `/products`, with approved detail pages by slug |
| Company and work | `/work`, `/work/[slug]`, `/company`, `/company/founder`, `/company/philosophy`, `/insights`, `/insights/[slug]`, `/faq` |
| Intake | `/contact`, `/request-quote`, `/consultation`, feature-flagged `/project-estimator` |
| Labs | `/labs`, `/labs/terminal`, `/labs/playground` and its experiments, `/labs/workspace` |
| Administration | `/admin/leads`, `/admin/leads/[id]`, `/admin/quote-requests`, `/admin/consultation-requests`, `/admin/clients` and added editorial modules |
| Client accounts | Feature-flagged `/client`, sign-in, invitation acceptance, account settings, assigned projects and authorized document downloads |

The legacy `/projects`, `/case-studies`, `/journal`, `/about`, `/philosophy`, `/terminal`, `/playground` and `/os` bookmarks redirect to those canonical destinations. Project and article slug links and locale query parameters carry forward.

## Implementation files

| Scope | Files |
| --- | --- |
| Added business pages and design | `src/components/business-{home,page,intake,request-form}.tsx`, `src/app/business.css`, `src/i18n/{business,intake}.ts`, `public/editorial/enterprise-architecture.webp` |
| Added services and data | `src/lib/business/`, `src/components/admin/{business,portal}.tsx`, `src/app/client/`, `src/app/api/client/file/[id]/route.ts`, both enterprise migrations |
| Updated existing surfaces | Localized homepage, layout and catch-all page, navigation, footer, contact form, admin route, API router, sitemap, robots, RSS, proxy, assistant API, public API, content model, config and Supabase types |
| Release and verification | `Dockerfile`, `.dockerignore`, `compose.example.yaml`, `.env.example`, README, architecture and release documentation, updated browser scenarios and unit and SQL tests |

## Approval gates

- Confirm public service scope and delivery capacity, founder evidence, project rights and classifications, supportable outcomes, release logo variants, real product and case-study screenshots and portfolio assets. Publish approved records through the existing CMS.
- Validate English, French and German editorial entries and publish reviewed notices, terms and public contact details.
- Configure a dedicated staging Supabase project, Upstash and Resend. Exercise actual contact, quote acknowledgement, consultation, invitation, revocation and file access. Enable a model or calendar provider only if the owner wants that integration. Pricing is handled by manual review. The portal records invoice status.
- Obtain explicit owner approval before production migrations, public deployment, paid resources or remote push.

Use the [deployment guide](DEPLOYMENT.md), [migration and rollback plan](MIGRATION_PLAN.md) and [release checklist](RELEASE_CHECKLIST.md) for staging and release.
