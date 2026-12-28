# Hosted database hardening — 19 December 2026

## Scope

The dedicated, disconnected P-TENQ Supabase instance was initialized using all six existing migrations from commit `eb37b21ed3ee56c17b19b66fa9736025a13292e2`. No production hosting/environment variables were changed. The owner authorized the isolated database and this feature branch only.

The additive migration `supabase/migrations/20261219144150_database_access_hardening.sql` converts both membership/owner helpers to SECURITY INVOKER, restricts anonymous execution and membership grants, caches independent per-statement identity lookups in four policies, and adds eleven covering foreign-key indexes. Existing RLS roles, MFA checks and client assignment gates are preserved. No content, users, secrets or project records are included in the migration.

## Verification performed against the hosted database

- All 28 application tables had RLS enabled, and five storage buckets were private before the change.
- Confirmed anonymous execution of is_admin is denied, anonymous membership reads and authenticated membership updates are denied, authenticated own-membership reads are allowed, and neither membership helper uses SECURITY DEFINER.
- A rollback-only SQL regression exercise passed quote idempotency, AAL1/AAL2 checks, owner/editor/client boundaries, approved-only content, CRM access, two-tenant organization/project/invoice/document isolation, support creation, cross-tenant support denial and assignment revocation. The transaction rolled back all synthetic records; confirmed zero auth users, contacts, content and enabled feature-flag fixtures remained.
- Security advisor: public anonymous SECURITY DEFINER warning cleared. Six callable authenticated SECURITY DEFINER operations remain, protected by existing explicit membership/assignment checks. These require continued review; they are not a clean security sign-off.
- Performance advisor: foreign-key coverage and auth RLS initplan findings cleared. Multiple permissive policies and unused/new indexes remain. Do not remove unused indexes on an empty database merely to clear an advisor.
- The server-only enquiry attachment table intentionally has RLS with no client-facing policy. No anonymous or authenticated grants should be added.
- Full build and CI verification are separate from the hosted SQL exercise. Do not enable the client portal or live intake until provider/browser tests pass.

## Migration history reconciliation

The first six SQL files were applied with the Supabase management migration tool, which generates its own remote version IDs. Their contents came verbatim from the above Git commit. The seventh file uses its actual generated hosted version, so its filename corresponds to the recorded version. The historical mapping is below.

| Source version | Hosted history version | Migration |
| --- | --- | --- |
| 202612120001 | 20261219133333 | portfolio |
| 202612120002 | 20261219133517 | immersive |
| 202612140003 | 20261219133530 | enterprise_intake |
| 202612140004 | 20261219133558 | client_portal |
| 202612150005 | 20261219133602 | visual_media |
| 202612150006 | 20261219133606 | contact_recovery |
| 20261219144150 | 20261219144150 | database_access_hardening |

Do not run a linked CLI database push against this instance until the ledger is reconciled. Verify the remote schema and recorded statements against source, take a suitable backup, and review an explicit migration-history repair plan with the owner first. Do not replay the first six DDL files or delete live tables to repair the ledger. Future migrations must be tracked in both Git and the intended database.

## Release / rollback

This branch is not a production release. Leave main, live Netlify settings, public publishing, and client portal rollout unchanged. The migration is additive apart from restricted privileges, policy expressions and function security mode; the corresponding prior grants, policy expressions and helper security modes are in the original migrations. If a legitimate workflow regresses, review a targeted compensating migration rather than dropping data or reversing unneeded permission restrictions. Confirm CI, hosted Auth/MFA, real API intake, notifications, storage access and operator sign-off before a production migration or deployment.
