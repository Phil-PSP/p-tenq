# Services redesign

The public Services page uses the approved, localized 12-service catalogue in `src/lib/business/services-catalogue.json`, adapted by the server-only `services-content.ts` module. Its service copy, supporting industries, challenges, engineering process, technologies, and FAQs render without a Supabase or CMS dependency. Search, category filters, localized detail routes, metadata, and sitemap entries use the same built-in service records.

CMS project records remain optional enhancements. Only verified, published records can appear publicly; query errors fall back to the built-in page. The five supplied project concepts are shown only in local review mode with draft labels. They are not used in public queries or AI context. Existing CMS publication rules and RLS remain unchanged.

The page includes original service-specific SVG illustrations, responsive layouts, a scope configurator, consultation and quote actions, and localized English, French, and German content. The configurator prefills the existing business request form and submits through `/api/business/enquiry`, retaining its validation, consent, idempotency, and rate limits.

Local production build, route, locale, theme, responsive, and browser screenshot verification are recorded in `docs/PROGRESS.md`. No database schema or production records were changed. The changes are pushed to `origin/feature/services-redesign` and remain unmerged and undeployed.
