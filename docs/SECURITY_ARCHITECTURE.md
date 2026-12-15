# Security architecture

Public requests use bounded JSON, Zod, an origin check, an idempotency key, a honeypot and Upstash limits. Supporting PDFs are size- and signature-checked and served as attachments to authorized staff. Upload only samples in staging. Content validation does not scan the internals of a PDF for malware.

The Command Centre enforces active membership and AAL2, and the portal administration checks the owner role both in the app and in PostgreSQL. Tenant access requires an assignment to the exact project. Tickets, records and Storage policies follow that assignment. A revoked assignment prevents issuance of a new signed URL. Existing links expire after 60 seconds.

AI retrieves approved excerpts through the public client and has no tools or private data access. Keep contact and portal features off while provider credentials are unavailable. Upstash protects the existing Vercel client address path; self-hosted deployments should configure a trusted ingress for additional per-client limits because the app groups self-hosted requests in a shared limit.

Before collecting real personal data, review registration duties, collection notices, processor arrangements, access and deletion procedures, retention periods and any cross-border processing under Ghana’s Data Protection Act. Document the owner’s decisions and verify the current rules with the Ghana Data Protection Commission. [Data Protection Act, 2012](https://dpc.gov.gh/regulation/instruments/act-843/) [Registration guidance](https://dpc.gov.gh/services/register-as-a-data-controller-or-processor/)
