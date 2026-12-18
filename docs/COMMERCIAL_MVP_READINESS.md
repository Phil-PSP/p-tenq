# Commercial MVP readiness

This is a release checklist, not a declaration that the live site is market-ready. The commercial experience should never depend on publishing private preview fixtures or bypassing the existing verified-content and approval rules.

## Implementation in this branch

- Homepage and Company page respect both the approved founder record and the private local-preview founder source. The latter remains unavailable in production.
- The homepage explains defined-scope projects, MVP development, phased engineering and maintenance as possible engagement models, with price and deliverables confirmed in a written proposal.
- Homepage enquiry actions follow online-intake availability, ordinary contact form availability and owner-approved direct channels. A production build with none of these sends visitors to the service catalogue rather than promising an unavailable submission.
- Approved direct channels are displayed on the homepage.
- The release and optimized preview browser suites cover the updated paths. Verification must pass on the final commit.

## Hosting and configuration

Run `npm run check:commercial` with the production configuration loaded securely. This checks environment configuration only; it does not prove that providers are reachable, email is delivered, or content has been published.

1. Reconnect the existing Netlify site to the recreated GitHub repository `Phil-PSP/p-tenq` with the intended release branch and preserve its domain and environment settings.
2. Ensure `NEXT_PUBLIC_SITE_URL` is the canonical HTTPS origin and the Supabase URL/publishable key point to the intended project. Configure the service role, Upstash Redis URL/token and cron secret only in protected server-side hosting settings.
3. Confirm deployed Supabase migrations, RLS and storage policies before enabling intake. Set `PTENQ_BUSINESS_INTAKE=true` only when the backend is operational; contact/quote functionality also requires Supabase and Redis.
4. Set `PTENQ_PUBLIC_CONTACT_APPROVED=true` and configure at least one owner-approved contact value: `PTENQ_PUBLIC_CONTACT_EMAIL`, `PTENQ_PUBLIC_CONTACT_PHONE`, `P_TENQ_WHATSAPP_NUMBER`. Phone and WhatsApp numbers must be in international +country-code format.
5. When using Resend, configure the verified sender and recipient settings. Confirm delivery; otherwise designate an operator to monitor the stored enquiry inbox.
6. Keep `P_TENQ_LOCAL_PREVIEW` disabled for public hosting. Never copy private editorial fixtures, credentials, real client information or unapproved media into GitHub.
7. Keep the client portal off until role, organization, document and assignment access tests pass on an isolated/staging environment.

## Owner-approved content

Populate the existing CMS and approve public media before publication. Each entry must have a verified source, appropriate locale, and the existing published/verified approval state.

- Founder: approved name, professional title, biography, portrait rights, relevant experience and links.
- Company: brand identity, real business location/service area, contact channels, and registration details only if applicable and confirmed.
- Work: at least three distinct projects with a genuine problem, development stage, implemented features, architecture, authorized screenshots and the owner's role. Label conceptual, prototype, MVP, pilot and live work accurately. Do not invent clients, deployment status, savings, case results, reviews or logos.
- Articles: useful engineering material with verified author attribution and permission to publish illustrations.
- Legal: review the actual enquiry fields, retention, hosting, payment/analytics/AI providers, user rights and terms of engagement with the owner and appropriate professional advice where needed. Publish approved policies, not generic draft claims.
- Commercial options: confirm which engagement models can actually be offered, availability, budget expectations and contract terms. Do not publish unapproved prices or delivery guarantees.

## Go/no-go acceptance

- [ ] GitHub Actions passes lint, type checking, unit/integration tests, audit, optimized production checks and all optimized preview browser checks.
- [ ] Confirm GitHub repository visibility is intentional and review tracked history for sensitive content.
- [ ] Preview founder link works; production does not expose unapproved founder or other draft information.
- [ ] Verify a controlled enquiry, quotation and consultation from public browser submission through the authorized inbox, acknowledgement and operator follow-up.
- [ ] Test at least one approved email/phone/WhatsApp channel on mobile and desktop.
- [ ] Publish at least three owner-approved project records, founder/company details, relevant articles and reviewed policies.
- [ ] Verify public search, indexing, sitemap and locale behaviour against published content only.
- [ ] Test responsive layout, keyboard navigation, reduced motion and representative critical journeys.
- [ ] Confirm no promised CTA routes to a disabled, broken or unavailable workflow.
- [ ] Record rollback commit and restore procedure; obtain owner sign-off before merging or deploying.

## Rollback

Keep main unchanged while reviewing this branch. If a preview verification fails, repair the branch rather than weakening tests. If a released change regresses production, revert the release commit and redeploy the known-good version; do not overwrite content history or change storage policies as a shortcut.
