# Deployment and administrator setup

## Local preview

From the workspace, use Node.js 24 LTS and npm.

```powershell
npm ci
npm run dev
```

Open http://localhost:3000. The preview is marked as drafts when no Supabase configuration is supplied. In local draft preview, supplied unapproved logo art is served from ignored `private/draft-media/brand/` for review; public production routes return 404 for those assets. The app uses its database when configured. The Command Centre at http://localhost:3000/admin shows setup guidance until Supabase Auth is available. A production build can run without integration credentials for verification. Vercel's build command additionally checks the production environment.

## Supabase

1. Prepare an isolated development project and a separate approved production project. Keep email signup disabled for this portfolio.
2. Apply [the portfolio migration](../supabase/migrations/202612120001_portfolio.sql) followed by [the additive immersive migration](../supabase/migrations/202612120002_immersive.sql) through the Supabase CLI or SQL Editor. On an existing instance, apply only pending migrations. Verify RLS and storage access as an anonymous visitor, authenticated user and administrator.
3. Create the administrator account in Supabase Auth. Copy its UUID from the Auth user list and add membership using the SQL Editor. Do this through the project owner account with an approved user UUID.

   ```sql
   insert into public.admin_users(user_id,role,is_active)
   values ('REPLACE_WITH_APPROVED_AUTH_USER_UUID','owner',true);
   ```

4. Enable TOTP MFA in Supabase Auth. Sign in at `/admin/login`, add the setup key to an authenticator and verify a current six-digit code. Use a controlled password and authenticator recovery process. Configure email delivery for recovery and add `https://YOUR-DOMAIN/api/auth/callback` to allowed Auth redirect URLs, plus the exact approved local or preview origin when needed.
5. Optionally load draft fixtures into an isolated instance with `npm run seed:drafts -- --development-database`. This command inserts drafts and skips duplicates. Review professional claims and content translations in the editor. Upload actual owner artwork and PDFs through Media. Select the portrait as the About entry cover and activate an approved resume for each available locale.

## Environment

Copy [.env.example](../.env.example) to `.env.local` locally. Configure Vercel environment values separately for Preview and Production.

| Variables | Source and purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical HTTPS origin used for SEO and password recovery. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Project URL and publishable Data API key from Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only Supabase role for intake, scheduling, private downloads and storage writes. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Redis REST credentials for distributed request limits. |
| `CRON_SECRET` | Random server-side secret for the Vercel cron authorization header. |
| `GITHUB_TOKEN` | Optional GitHub token for public metadata requests. Give it minimal scope. |
| `RESEND_API_KEY`, `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL` | Optional inbox notifications. Configure a verified sender domain and an owner-approved recipient. |
| `P_TENQ_WHATSAPP_NUMBER` | Optional public WhatsApp contact number in international format, starting with `+`. Set it before building the site to enable the floating chat link. |
| `AI_ENABLED`, `AI_PROVIDER`, `AI_MODEL` | AI enablement and provider/model selection. Supported providers are the OpenAI provider and Vercel AI Gateway. |
| `OPENAI_API_KEY`, `AI_GATEWAY_API_KEY` | Server-side credential for the selected provider. |
| `AI_DAILY_REQUEST_LIMIT`, `AI_MAX_OUTPUT_TOKENS`, `AI_DAILY_COST_LIMIT`, `AI_RESERVED_COST_PER_REQUEST` | Limits and a conservative per-request USD reservation set from your model’s current price and maximum request envelope. Set an independent provider budget if available. |
| `AI_EMBEDDING_MODEL` | Reserved sample configuration. The current retrieval implementation uses PostgreSQL text search. |
| `ANALYTICS_ENABLED`, `ANALYTICS_RETENTION_DAYS` | Enable aggregate counters and define retention from 7 to 365 days. Page analytics require visitor opt-in on the privacy page. |

## Release and rollback

Configure optional booking, moderation, newsletter delivery and appearance in [the immersive settings guide](FEATURE_FLAGS.md).

Run the CI checks, validate configuration with `npm run check:production`, then obtain approval to link or upload the project to Vercel. Automatic Git deployments are disabled in the project configuration. Choose the domain and hosting plan after the owner reviews eligibility and costs. Vercel cron is configured for 01:00 UTC daily. Approve a plan and change cadence if publication requires more precision. [Vercel Git configuration](https://vercel.com/docs/project-configuration/git-configuration)

Check HTTPS, canonical URLs, search, RSS, sitemap, portfolio links, image alternatives and draft exclusion. Verify full MFA and recovery, publish and withdraw a test entry in an isolated environment, exercise the contact acknowledgement and notification, run a small AI request, test budget exhaustion and download an approved PDF. Review access logs and provider errors under the relevant service accounts. [Supabase MFA guide](https://supabase.com/docs/guides/auth/auth-mfa/totp)

Export the database and Storage objects under the hosting plan’s backup policy. Store both in approved encrypted storage and verify restores in an isolated project. Before a release, record the linked source commit, Vercel deployment and applied migration version. Roll back the app to the previous known-good deployment using Vercel, then reconcile any data/schema change with a reviewed forward migration or an approved backup restore. [Vercel deployments](https://vercel.com/docs/deployments)

## Owner review before publication

- Approve the logo and favicon, portraits, gallery and workspace photographs, screenshots and the public CV.
- Verify employer and department names, engagement and leadership dates, graduation and qualification status, credentials, project maturity and individual contributions.
- Confirm approved repository and demo URLs, showcase assets, contact information, privacy and terms.
- Authorize publishing content and deploying to the selected environment after the provider tests pass.
## Enterprise and Docker release

Apply the enterprise migrations to disposable or staging Supabase in timestamp order. Complete the [release checklist](RELEASE_CHECKLIST.md) before requesting a production migration or public release. The Vercel setup continues to use the existing build command and environment configuration.

The multi-stage Dockerfile produces Next.js standalone output and starts it as the built-in non-root `node` user. The container health check calls `/api/health`. Mount or inject private runtime configuration using your environment system. Docker excludes local env files from its build context. For local staging, supply a populated staging `.env.local` and run `docker compose -f compose.example.yaml --env-file .env.local up --build`. The Compose example binds the port to localhost. Set the public `NEXT_PUBLIC_SITE_URL` at build and runtime for the production origin. Terminate TLS at the ingress for an approved public deployment.

| Setting | Purpose |
| --- | --- |
| `PTENQ_BUSINESS_INTAKE` | Enables quote and consultation submissions after Supabase, Redis and the enterprise intake migration are ready. |
| `PTENQ_ARCHIVED_LEAD_RETENTION_DAYS` | Set to an approved period from 30 to 3650 days. The authorized cron permanently removes archived leads, attached PDFs and related request details after that period. The default of 0 disables removal. |
| `PTENQ_ENQUIRY_ACKNOWLEDGEMENT` | Enables a reference-only email to the requester when Resend and the contact email settings are configured. |
| `PTENQ_PUBLIC_CONTACT_APPROVED` and `PTENQ_PUBLIC_CONTACT_EMAIL` | Expose only owner-approved contact channels. The WhatsApp number uses the same approval switch. |
| `PTENQ_CLIENT_PORTAL` | Enables the application portal when Supabase and Redis are configured and the `client_portal` database flag is on. Invitations require Resend and a verified sender. |

See the [migration plan](MIGRATION_PLAN.md) for rollback order. Verify `/api/health`, `/sitemap.xml`, canonical legacy redirects and provider setup on the selected target.
