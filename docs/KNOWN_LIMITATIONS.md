# Known limitations and release blockers

- Approved portraits, project screenshots, gallery images, diagrams, qualifying documents, career dates and professional milestones remain in the existing verification workflow. The homepage uses the credited hardware photograph and the supplied logo artwork.
- Booking hands visitors to the configured provider for timezone conversion, available appointments, confirmation and cancellation. Until a provider URL is configured, the route provides a contact link.
- Live MFA sessions, remote database and Storage behavior, actual collaboration delivery, newsletter emails and assistant provider responses require configured integrations and a staging project. The local SQL tests use PGlite with Supabase-shaped authentication and storage schemas. The live migration has not been run against a production database.
- Newsletters are sent in explicitly approved batches. Gallery comparison uses explicitly tagged approved pairs, and article series use tags on published posts. Optional cursor customization is outside the upgrade. Language-specific source content requires published translations.
- New immersive explanatory copy currently appears in English within the existing localized shell. Production field INP, real-traffic Lighthouse results and manual screen-reader acceptance remain deployment checks.
