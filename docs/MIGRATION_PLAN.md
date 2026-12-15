# Migration plan

The enterprise implementation is on `migration/p-tenq-enterprise`. The existing working-tree changes traveled with the branch. Before a release, review the combined diff and capture a verified source checkpoint.

Apply the two new SQL migrations in timestamp order to a disposable or staging Supabase database after taking a backup. Run the publication, CRM, tenant, Storage and provider tests described in the release checklist. Older application code can continue to use the original enquiry and editorial endpoints with these additive migrations in place.

For an application rollback, disable enterprise intake, disable the portal environment and database flags, and redeploy the previous verified build. The previous build can use the expanded database while intake records are retained.

For a database rollback, export new rows and private documents first. With the owner’s approval, use a new reverse migration. Remove portal triggers, Storage policies and portal functions before removing the portal tables and bucket. Remove the enterprise contact trigger and functions before removing enterprise tables. Restore the previous search function and kind constraints after any new-kind records have been migrated or archived outside the live editorial table. Never restore a prior backup over a database that still has requests or client records to retain.
