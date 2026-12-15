# Recovery roadmap

1. Reproduce the live and local gaps and identify provider requirements. See [the audit](../audits/PRODUCTION_RECOVERY_AUDIT.md).
2. Review the 91 proposed records in localhost. AMPCOR 360 and UniSmartAssist lead case-study review. See [content inventory](../content/CONTENT_INVENTORY.md).
3. Configure an isolated Supabase instance and validate the seed, publication, withdrawal, CV and existing admin pathways with test accounts. Verify contact, quote and consultation persistence with an isolated Redis and test mail sender.
4. Collect owner evidence, clear essential factual claims and assets, and review French and German copy. Assess privacy and retention for the configured providers.
5. Obtain separate approval for a clean release checkout, migrations and Netlify publication. Check [the release checklist](../deployment/RELEASE_CHECKLIST.md) and [rollback plan](../deployment/ROLLBACK_PLAN.md).
