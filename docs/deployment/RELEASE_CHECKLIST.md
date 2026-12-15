# Recovery release checklist

- Confirm `https://p-tenq.netlify.app` and the existing private GitHub origin. Use the isolated checkout for an approved release and exclude `private/`, raw owner images and test reports.
- Confirm the Supabase target, migration state, RLS, administrator MFA and auth redirect allowlist. Confirm the storage buckets and configured login URLs in staging.
- Verify the approved WhatsApp URL. Configure and test Supabase and Redis for online intake. Set the business intake feature flag only after schema verification. Test the sender domain, notifications, optional acknowledgement, privacy link and retention.
- Approve and publish only reviewed records. View authenticated and anonymous results, desktop and mobile views, metadata, sitemap and case-study media. Verify that unreleased locales and client records remain private.
- Record the last good Netlify deploy and previous Git SHA, then obtain explicit permission before a preview, Git push, production migration or deploy. Run the approved post-deploy read-only checks before enabling real intake. [Next.js on Netlify](https://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/)
