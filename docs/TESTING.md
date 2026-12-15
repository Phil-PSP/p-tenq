# Testing

For local checks run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`. On Windows PowerShell use `npm.cmd` if execution policy blocks `npm.ps1`.

The PGlite suite applies the migrations in order to a Supabase-shaped local database. It checks approval and search isolation, storage policies, AAL2, idempotent intake, lead concurrency, project membership, ticket reads and writes, and disabled-portal policies.

Playwright checks both the optimized local preview and the release build. Provider-free preview shows the quote review stage and explicit setup feedback. Release tests check that draft artwork, unverified project and service pages, protected routes and unavailable endpoints stay private. Stage live integrations on a dedicated database with two unrelated test clients before enabling the portal. Run a manual screen-reader and keyboard pass in supported languages.

Use `node scripts/measure-preview.mjs` with a running optimized build to capture local browser measurements. Capture deployed Lighthouse runs and real field Web Vitals separately.
