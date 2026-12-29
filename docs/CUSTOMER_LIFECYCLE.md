# Customer lifecycle — first commercial workflow

## Operator journey

1. Open a genuine enquiry via Command Centre → Leads. Qualify it and record a consultation or follow-up using the existing CRM.
2. Under **Quotations & onboarding**, create a private draft with up to eight priced line items, an explicit currency, scope, notes and validity date. Edit while Draft; review the printable branded quotation before sending it yourself. The document can be printed or saved as PDF from the browser.
3. Record Sent only after actual external delivery. Add an accurate evidence reference in the history. Sent quotations are immutable.
4. Record Accepted or Declined only after a real customer decision. Acceptance atomically marks the lead Won; expired quotations cannot be accepted. Withdraw an unused or expired draft/sent quotation before preparing a replacement.
5. On an accepted quotation with a Won lead, choose an existing client organization or enter a new one. Conversion is transactional and repeat-safe, creating one private Discovery project with the quoted scope. It does not create memberships, send invitations or collect money.
6. Use the existing client-project interface to record milestones, deliverables, documents, invoices and support tickets. Command Centre → Proposals includes quotation queues and recorded invoice totals per currency and status.

## Security and scope

- Owner with AAL2 only. No proposal table write grants to signed-in users; authenticated users can read only with the owner policy. Guarded RPCs enforce status, validity date, version, total and one active quotation per lead; private definer bodies have explicit auth checks, fixed search paths and restricted execute grants. Conversion locks the lead then proposal, creating project and link in one transaction. All changes are audited using existing audit logs.
- Prices use integer minor units and database-computed totals; tax and third-party expenses, if applicable, must be entered explicitly as line items. There is no tax calculation, processor connection, automated email, e-signature, invoice PDF or promise of delivery. Invoice totals reflect manually recorded statuses, not processor settlement.
- Proposals and their activity follow the existing lead retention policy (deleting an archived lead cascades its proposals; the delivery project remains independent). Do not archive commercial records needed for agreement, tax or dispute retention without a separate approved record-retention policy.
- Printable documents contain only the lead name/organization, enquiry reference, quotation and approved contact channels. They require MFA and owner access, are dynamically rendered, and are not publicly indexed.
- Existing CRM, public content, client permissions, flags and payment settings are unchanged. No real invitations or payments are sent by these functions.

## Release gate

The additive migration `20261229010427_customer_lifecycle.sql` must run on a verified staging database before production. Tests use isolated PGlite with Supabase-style roles, JWT claims and storage stubs. Test hosted owner sign-in, editor/ordinary client denial, quotation creation and acceptance, project onboarding, invitation/revocation and two-tenant isolation before enabling the client portal. Netlify previews without the migration display an explicit unavailable state. Production migration, release and paid integrations each require owner approval.
