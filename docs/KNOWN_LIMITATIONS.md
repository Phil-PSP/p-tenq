# Known limitations and release blockers

- Owner identity and career claims, project maturity, repository links, portraits, logos, screenshots, gallery images, diagrams, qualifying documents and professional milestones still need owner verification. Unverified brand PNGs are kept in ignored `private/draft-media/brand/`; public pages use neutral artwork until approval.
- The public homepage introduces the business and displays verified work and writing as those entries are published. Approved case studies, media and live contact provider configuration are pending.
- Booking hands visitors to the configured provider for timezone conversion, available appointments, confirmation and cancellation. Until a provider URL is configured, the route provides a contact link.
- Live MFA sessions, remote database and Storage behavior, actual collaboration delivery, newsletter emails and assistant provider responses require configured integrations and a staging project. The local SQL tests use PGlite with Supabase-shaped authentication and storage schemas. The live migration has not been run against a production database.
- Newsletters are sent in explicitly approved batches. Gallery comparison uses explicitly tagged approved pairs, and article series use tags on published posts. Optional cursor customization is outside the upgrade. Language-specific source content requires published translations.
- New immersive explanatory copy currently appears in English within the existing localized shell. Production field INP, real-traffic Lighthouse results and manual screen-reader acceptance remain deployment checks.
## Enterprise release gates

- Service scope, product records, verified case-study evidence, founder profile and public artwork need owner review and publication. The source assets named in the brief remain subject to the existing verification controls.
- Live Auth invitations, Resend notification and acknowledgement, Upstash, Supabase Storage, and model provider behavior need staging verification.
- Portal invoices record amounts and status. Live payment collection remains outside the release. Optional community and immersive experiences use the existing release flags.
- Browser automation covers key routes. Manual screen-reader review, deployed Lighthouse measurements and field Core Web Vitals are pending.
