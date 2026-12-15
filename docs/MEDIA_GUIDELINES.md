# Media guidelines

## Prepare assets

Use `public/images/brand`, `services`, `solutions`, `industries` and `editorial` for reviewed static identity, concept and editorial imagery. Store working masters and private drafts outside `public/`. Keep approval records, consent and documentation containing private information out of Git.

Preserve the approved brand files and use actual photographs for the founder, clients and staff. Use actual application captures for screens, ideally from an isolated workspace populated with synthetic records. Review every crop for customer details, account identifiers, credentials and browser chrome. A named client, verified result, or implemented architecture needs its own approval before publication.

Provide concise alt text in the language of the content entry. Keep decorative concepts silent for assistive technology. Add public attribution when a license requires it. Record the creator, original source, license URL and any transformations. For an owner-controlled asset, record the rights confirmation outside the public metadata fields.

Default to WebP for the stored raster. Next Image may serve AVIF or WebP based on browser support. Use SVG for interoperable vector marks and interface icons when the source is trusted. Retain the native screenshot ratio. Use 1200–1600 px on the long edge for most large editorial photos, and target about 120 KB for common optimized hero renditions. Keep the original source when a future crop needs more detail.

## Command Centre workflow

1. Open **Media** and upload the file privately. PNG, JPEG and WebP still images are normalized to WebP. Private PDF handling follows the existing workflow.
2. Enter alt text, public credit, license, and HTTPS source and license links. The library shows the normalized dimensions. Set horizontal and vertical crop focus from 0 to 100. A value of 50 centers the image. View the page on desktop and mobile after publishing a reviewed entry.
3. Review the private upload, then approve it. The public service resolves approval from the `published-media` bucket and asset record. Media edits use a revision check and invalidate public content caches.
4. For the homepage hero, create or edit a **Homepage** entry with slug `enterprise-hero` in the relevant language. Select the approved cover, verify and publish the entry. The local Digital Core art remains the default until that entry is published.
5. To replace a cover, upload and approve the replacement first. Withdraw the relevant published content entry, select the new cover and republish once reviewed. This keeps shared library IDs stable for other entries.
6. For a product or case-study carousel, create one approved **Gallery** entry per capture. Set its category to the exact product or project slug and set sort order. The gallery shows verified published captures with real approved media. The device frame uses CSS and keeps the original screen aspect visible.

## Database changes

The additive `202612150005_visual_media.sql` migration adds dimensions, focal coordinates, licensing fields and an edit revision to `media_assets`. Existing rows remain valid with centered crops and unknown dimensions. Existing Supabase RLS, approval and bucket rules still govern access. Apply the migration to a disposable or staging project before exercising the updated CMS. Production migration and release require owner approval.
