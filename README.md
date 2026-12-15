# P-Tenq 3.0

P-Tenq is a founder-led technology solutions platform for custom software, digital operations and automation. The site also includes the founder portfolio, engineering insights and Labs.

```powershell
npm ci
npm run dev
```

Open http://localhost:3000. The unconfigured local preview includes editable drafts from the supplied specification. The Command Centre is available at `/admin` once a Supabase administrator has been provisioned and has enrolled in MFA.

| Check | Command |
| --- | --- |
| Lint and types | `npm run lint` and `npm run typecheck` |
| Unit, component and PostgreSQL migration integration | `npm test` |
| Build | `npm run build` |
| Browser and accessibility tests | `npx playwright install chromium`, then `npm run test:e2e` |
| Dependency audit | `npm audit --audit-level=high` |
| Production variables | `npm run check:production` |

The browser suite generates its own draft artwork. To run it against an optimized draft preview, set `P_TENQ_LOCAL_PREVIEW=1` for both `npm run build` and `npm run test:e2e`. For release checks, build with draft preview disabled and without provider credentials, set `P_TENQ_TEST_PRODUCTION=1`, then run `npm run test:e2e`.

- [Progress and verification](docs/PROGRESS.md)
- [Architecture and route map](docs/ARCHITECTURE.md)
- [Deployment, environment and administrator setup](docs/DEPLOYMENT.md)
- [Immersive routes and authoring](docs/IMMERSIVE_EXPERIENCE.md)
## Enterprise migration

P-Tenq now leads with services, business solutions and project enquiries. The migration keeps the portfolio available through the founder profile and Labs, and extends the existing Command Centre with intake, leads and client administration.

Use `npm run dev` to review the business site locally. Set up authorized staging providers before enabling real submissions or client invitations. See [implementation progress](docs/PROGRESS.md), [deployment](docs/DEPLOYMENT.md), and the [release checklist](docs/RELEASE_CHECKLIST.md).
