# P-Tenq 3.0

P-Tenq is Qhophi Etornam’s professional portfolio, engineering journal and technology workspace.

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

- [Progress and verification](docs/PROGRESS.md)
- [Architecture and route map](docs/ARCHITECTURE.md)
- [Deployment, environment and administrator setup](docs/DEPLOYMENT.md)
- [Immersive routes and authoring](docs/IMMERSIVE_EXPERIENCE.md)
