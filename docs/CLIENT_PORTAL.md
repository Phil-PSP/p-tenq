# Client portal

The portal runs at `/client` and the owner manages records from `/admin/clients`. Enable both `PTENQ_CLIENT_PORTAL` and the database feature flag only after staging isolation and provider checks. Use test addresses and synthetic records in staging.

Create an organization, create a project under it, and invite a client by email. The owner action asks Supabase Auth for a one-time verification token, grants the account access to the selected project and sends the invitation through configured Resend. Acceptance is a deliberate form submission. The client can set a password for subsequent sign-ins. The owner can reissue an expired invitation or revoke an assignment. [Supabase generateLink](https://supabase.com/docs/reference/javascript/auth-admin-generatelink) [Supabase verifyOtp](https://supabase.com/docs/reference/javascript/auth-verifyotp)

Client accounts see assigned projects, progress, milestones, deliverables, notices, document links, support threads, feedback and invoice status. Files are private PDFs, downloaded through a fresh 60-second signed link. Invoices record amounts and status for review. The portal has project-scoped notifications. Provider delivery, session recovery, malware screening and a production retention schedule are release checks. [Supabase private downloads](https://supabase.com/docs/guides/storage/serving/downloads)

The owner controls the portal flag and assignments. Revoking a client’s last project assignment in an organization also removes their organization membership. The dashboard shows recent announcements and notifications from assigned projects.
