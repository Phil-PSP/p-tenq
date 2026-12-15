# Database design

The two enterprise migrations extend the current Supabase PostgreSQL schema. Services, solutions, industries, products, case studies, founder content and insights use the existing editorial tables, verification, revisions and generated full-text vector. Public retrieval uses the anonymous database client.

`202612140003_enterprise_intake.sql` keeps all enquiries in `contact_messages`. It adds one-to-one `business_requests` and `leads`, private optional PDF attachments and append-only lead activity. A transaction inserts the request, creates its CRM lead and stores the attachment. The existing request key makes retries idempotent. Admin lead updates check the stored version and validate the consultation transition in the database.

Consultations record the submitted preference and the administrator’s confirmed UTC appointment separately. The transition and appointment revision are audited. Administrator notifications and requester acknowledgements have separate delivery status.

`202612140004_client_portal.sql` adds organizations, organization members, explicit project assignments, project records, ticket messages and document metadata. Two foreign keys tie an assignment to a project and a member of the same organization. Projects are visible through explicit assignments. Client write functions allow support, comments and feedback for assigned projects. Private Storage objects resolve to authorized document rows.

See the [migration plan](MIGRATION_PLAN.md) for verification and rollback order.
