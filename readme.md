# MeritFlow

MeritFlow is CollabCircle's contribution tracking system. It synchronizes GitHub activity into Neon PostgreSQL, applies deterministic contribution scoring, and provides transparent analytics for members, projects, and administrators.

> Organization: **CollabCircle**
> Product: **MeritFlow**
> Timezone: **Asia/Dhaka**

## Purpose

GitHub activity is evidence, not automatically a fair contribution score. MeritFlow resolves activity to members and repositories, removes duplication and low-signal events, preserves history, applies an explainable policy, and exposes the result through a public dashboard and protected Admin Panel.

Design goals:

- GitHub is the source of truth for organization membership.
- Organization and personal repository sync are separate.
- Neon PostgreSQL is the durable system of record.
- Synchronization is idempotent, retry-safe, and logged.
- Non-GitHub ideas require explicit administrator review.
- Analytics remain responsive without infinite-long pages.

## Capabilities

### GitHub synchronization

- Automatic organization-member and organization-repository synchronization.
- Personal-account synchronization restricted to exact owner/repository allowlist entries.
- Separate organization and personal tokens.
- Merged PR, PR merger, PR review, review comment, issue, issue comment, and direct commit ingestion.
- Separate total, verified, and unverified commit records.
- Bot/noise filtering, duplicate prevention, incremental sync, scoped sync, repository resync, and full backfill.
- SUCCESS, PARTIAL, and FAILED SyncLog records.

### Public analytics

- All time, This month, and one historical year/month selector; future months are disabled.
- Five-slot leaderboard with an N/A fifth slot when fewer than five contributors exist.
- Paginated member and project contribution views.
- Interactive member/project donut charts with unique segment colors.
- All-time activity aggregation.
- Compact individual member analytics: Overview, Project impact, Activity patterns, and Verified work.
- Members directory with GitHub name, username, avatar, status, designation, search, and profile links.
- Project detail pages with member-level contribution breakdowns.

### Administration

- Secret-key authentication and sign-out.
- Organization sync, personal sync, and full backfill controls.
- Sync logs, schedules, and scoring configuration.
- GitHub-synchronized members; only designation and additional commit emails are editable.
- Repository tracking, pause/resume, unavailable-history retention, resync, and irreversible hard delete.
- Project-linked idea contribution review with adoption stage and 0–5 score.
- Last-month, current-year, and all-time CSV exports.

## Product surfaces

| Surface | Route | Responsibility |
| --- | --- | --- |
| Public dashboard | / | Summary, leaderboard, member/project analytics, activity |
| Members directory | /members | GitHub organization member directory |
| Member analytics | /members/:id | Paginated individual contribution history |
| Project detail | /projects/:id | Repository contribution breakdown |
| Admin Panel | /admin | Sync, governance, scoring, ideas, exports |
| API health | /api/health | Runtime and database status |
| API docs | /api/docs | Swagger UI |

The public site never receives GitHub tokens or the Admin secret.

## Architecture

~~~mermaid
flowchart LR
  Org[GitHub organization API] --> Sync[SyncService]
  Personal[GitHub personal API] --> Sync
  Cron[NestJS scheduler] --> Sync
  Sync --> Rules[Scoring engine]
  Rules --> Prisma[Prisma ORM]
  Prisma <--> Neon[(Neon PostgreSQL)]
  Neon --> API[NestJS REST API]
  API --> Public[Next.js public site]
  API --> Admin[Next.js Admin Panel]
  Admin --> API
  API --> CSV[Audit CSV]
~~~

| Layer | Responsibility |
| --- | --- |
| GitHub | External membership and activity source |
| NestJS | API, scheduled jobs, validation, synchronization, exports |
| SyncService | Pagination, source separation, filtering, deduplication, repository lifecycle |
| Scoring engine | Base points, impact, caps, ranking inputs |
| Prisma/Neon | Durable typed persistence |
| Next.js | Public dashboard, member/project pages, Admin Panel |
| Render/Vercel | Backend/frontend hosting |

### Synchronization sequence

~~~mermaid
sequenceDiagram
  participant A as Scheduler or administrator
  participant S as SyncService
  participant G as GitHub
  participant D as Neon
  participant U as UI
  A->>S: Request scoped or full sync
  S->>G: Fetch paginated records
  G-->>S: Members, repositories, activity
  S->>S: Filter, resolve, deduplicate, score
  S->>D: Upsert records and write SyncLog
  D-->>U: Stable database-first analytics
~~~

### Repository lifecycle

~~~mermaid
stateDiagram-v2
  [*] --> Available
  Available --> Paused: Admin pauses
  Paused --> Available: Admin resumes
  Available --> Unavailable: GitHub no longer returns it
  Paused --> Unavailable: GitHub no longer returns it
  Unavailable --> [*]: Admin hard deletes history
~~~

Unavailable repositories retain contribution history by default. Hard delete is explicit and irreversible.

## Scoring model

Default values live in SystemConfig.scoringWeights and are editable only through the protected Admin Panel.

| Event | Default points | Rule |
| --- | ---: | --- |
| Merged PR | 4.0 | Primary merged pull request contribution |
| Valid direct commit | 1.5 | Diminishing value after daily threshold |
| Direct commit after threshold | 0.25 | Same repository/day cap logic |
| Meaningful issue opened | 1.0 | Description longer than 30 characters |
| Issue closed | 1.0 | Qualifying close action |
| Approved idea | 0.0–5.0 | Explicit administrator-selected score |

Impact formula:

~~~text
impact = min(impactCap, floor((additions + deletions * 0.5) / 80) * 0.5)
~~~

Default impactCap is 3.0.

Correctness rules include PR-attached commit exclusion, bot/noise filtering, unique external IDs and SHAs, persisted same-day cap reconciliation, zero-total percentage safety, and deterministic ranking tie-breakers. Total commits come from CommitRecord and are reported separately from verified contributions.

## Idea contribution lifecycle

~~~mermaid
flowchart LR
  Create[Create linked idea] --> Pending[Pending review]
  Pending --> Decision{Administrator decision}
  Decision -->|Reject| Rejected[Rejected: zero points]
  Decision -->|Approve| Score[Select stage and 0-5 score]
  Score --> Locked[Approved and review-locked]
  Pending --> Update[Update details]
  Rejected --> Update
  Create --> Delete[Hard delete]
  Pending --> Delete
  Locked --> Delete
~~~

Ideas are linked to an active synchronized member and repository. Approved ideas cannot be reviewed twice. Update edits details only; status and score change through the review action. Delete permanently removes the record and does not call GitHub.

## Data model

~~~mermaid
erDiagram
  MEMBER ||--o{ CONTRIBUTION : earns
  REPOSITORY ||--o{ CONTRIBUTION : contains
  REPOSITORY ||--o{ COMMIT_RECORD : has
  MEMBER {
    string id PK
    string githubUsername UK
    string name
    string designation
    string avatarUrl
    boolean isActive
  }
  REPOSITORY {
    string id PK
    bigint githubRepoId UK
    string fullName UK
    enum source
    boolean isTracked
    boolean isAvailable
  }
  CONTRIBUTION {
    string id PK
    enum type
    string externalId UK
    string memberId FK
    string repositoryId FK
    float basePoints
    float impactBonus
    float totalPoints
    datetime occurredAt
  }
  COMMIT_RECORD {
    string sha UK
    string repositoryId FK
    boolean isVerified
    datetime occurredAt
  }
~~~

Authoritative schema: backend/prisma/schema.prisma.

## Repository structure

~~~text
MeritFlow/
├─ backend/
│  ├─ prisma/schema.prisma
│  ├─ src/
│  │  ├─ app.controller.ts / app.service.ts
│  │  ├─ admin.controller.ts / admin.service.ts
│  │  ├─ sync.service.ts
│  │  ├─ scoring/
│  │  └─ *.spec.ts
│  ├─ .env.example
│  └─ package.json
├─ frontend/app/
│  ├─ page.tsx, layout.tsx, globals.css
│  ├─ members/, projects/, admin/
│  ├─ donut-chart.tsx
│  └─ analytics panels
├─ doc/
├─ testing/
├─ LICENSE
└─ readme.md
~~~

## Local development

Prerequisites: Node.js 22 LTS, npm, reachable Neon PostgreSQL, GitHub read tokens, and an Admin secret.

### Backend

Preserve the existing backend/.env; do not replace it with the example file.

~~~powershell
cd backend
npm install
npx prisma generate
npx prisma db push
npm run start:dev
~~~

API: http://localhost:4000/api
Health: http://localhost:4000/api/health
Swagger: http://localhost:4000/api/docs

### Frontend

~~~powershell
cd frontend
npm install
Copy-Item .env.example .env.local
npm run dev
~~~

Set NEXT_PUBLIC_API_URL=http://localhost:4000/api. Frontend: http://localhost:3000.

First run: verify health, open /admin, authenticate, run Organization sync, run Personal sync only when configured, use Full backfill for historical ingestion, and review SyncLog.

## Environment variables

### Backend

| Variable | Purpose |
| --- | --- |
| DATABASE_URL | Neon pooled connection |
| DIRECT_URL | Neon direct Prisma connection |
| GITHUB_TOKEN | Organization GitHub token |
| GITHUB_ORG | Organization login |
| GITHUB_PERSONAL_REPO_TOKEN | Personal GitHub token |
| GITHUB_PERSONAL_REPO_ALLOWLIST | Exact comma-separated owner/repository names |
| ADMIN_SECRET_KEY | Protected admin secret |
| FRONTEND_URL | Allowed frontend origin(s) |
| TZ | Asia/Dhaka |
| PORT | Render backend port |

### Frontend

| Variable | Purpose |
| --- | --- |
| NEXT_PUBLIC_API_URL | Backend URL including /api |
| NEXT_PUBLIC_GMAIL_URL | Footer Gmail link |
| NEXT_PUBLIC_WEBSITE_URL | Footer website link |
| NEXT_PUBLIC_LINKEDIN_URL | Footer LinkedIn link |
| NEXT_PUBLIC_FACEBOOK_URL | Footer Facebook link |
| NEXT_PUBLIC_INSTAGRAM_URL | Footer Instagram link |
| NEXT_PUBLIC_X_URL | Footer X link |
| NEXT_PUBLIC_YOUTUBE_URL | Footer YouTube link |

Social URLs are loaded from environment configuration and are not hardcoded in components.

## API surface

Public routes: GET /api/health, /api/members, /api/members/:id?period=..., /api/dashboard/overview?period=..., /api/leaderboard?period=..., /api/projects?period=..., /api/projects/:id?period=..., and /api/timeline?period=....

Protected routes require x-admin-key: POST /api/admin/auth/verify, POST /api/admin/sync, GET /api/admin/sync-logs, GET/PATCH /api/admin/system-config, GET/PATCH /api/admin/members, GET/PATCH/DELETE /api/admin/repositories, POST /api/admin/repositories/:id/sync, GET/POST/PATCH/DELETE /api/admin/ideas, and GET /api/admin/export/csv.

Swagger at /api/docs is the runtime API reference.

## Deployment

~~~text
Neon PostgreSQL → Render backend → Vercel frontend
~~~

Render:

- Root directory: backend.
- Build: npm ci && npx prisma generate && npx prisma db push && npm run build.
- Start: npm start.
- Health check: /api/health.
- Configure all backend secrets in Render environment settings.

Vercel:

- Root directory: frontend.
- Build: npm run build.
- Set NEXT_PUBLIC_API_URL to the Render URL ending in /api.
- Set frontend social-link variables.
- Add the Vercel production origin to Render FRONTEND_URL.

Production smoke test: health, dashboard, Members, individual analytics, Admin auth, organization sync, personal sync if configured, CSV export, and sign-out.

## Security and safeguards

- Tokens, Neon credentials, and Admin secret stay in environment variables.
- Frontend source receives only NEXT_PUBLIC_* values.
- Admin mutations require x-admin-key.
- NestJS validation rejects unknown request properties.
- Helmet and controlled CORS are enabled.
- Personal repositories require an exact allowlist.
- Unique IDs and SHAs make retries safe.
- Failed syncs preserve the previous successful snapshot.
- Unavailable repositories retain history unless explicitly hard-deleted.
- Admin authentication is held in browser memory, not local storage.

## Testing and release gates

~~~powershell
cd backend
npm run build
npm test -- --runInBand

cd ..\\frontend
npm run lint
npm run build
~~~

Release requires successful backend build/tests, zero-warning frontend lint, successful frontend build, synchronized Prisma schema, healthy database connectivity, separate organization/personal sync verification, and no tracked secrets.

See testing/TEST_PLAN.md for the full automated and manual test plan.

## Visual documentation

### Public visitor flow

~~~mermaid
flowchart TD
  Home[Dashboard] --> Period[Select period]
  Period --> Summary[Summary metrics]
  Summary --> Leaderboard[Leaderboard]
  Leaderboard --> Member[Member analytics]
  Summary --> Projects[Project mix]
  Summary --> Activity[Contribution activity]
  Home --> Directory[Members directory]
  Directory --> Member
~~~

### Administrator flow

~~~mermaid
flowchart TD
  Login[Admin sign in] --> Sync[Sync and system]
  Sync --> Org[Organization sync]
  Sync --> Personal[Personal sync]
  Sync --> Backfill[Full backfill]
  Sync --> Policy[Scoring policy]
  Login --> Team[Team mapping]
  Login --> Repos[Repositories]
  Login --> Ideas[Idea contributions]
  Login --> Export[Audit export]
  Login --> Out[Sign out]
~~~

### Screenshot set

Capture approved desktop and mobile screenshots from a running deployment or authorized local environment and store them in doc/screenshots/:

| View | Route | Evidence |
| --- | --- | --- |
| Public dashboard | / | Period controls, leaderboard, analytics |
| Members directory | /members | GitHub avatars, usernames, designations |
| Individual analytics | /members/:id | View navigation and pagination |
| Admin operations | /admin | Sync controls and status |
| Repository governance | /admin repositories tab | Tracked, paused, unavailable, hard-delete states |
| Idea workflow | /admin ideas tab | Create, review, update, lock, delete |
| Audit export | /admin export tab | Period-specific CSV export |

Only real authorized captures should be committed as screenshots; mock metrics must not be presented as product evidence.

## Troubleshooting

### nest: not found

~~~powershell
cd backend
npm ci
npm run build
~~~

### Prisma P1001

Check DATABASE_URL, DIRECT_URL, Neon availability, network access, and pooler/direct URL roles. Do not replace production credentials while diagnosing a local issue.

### GitHub 422 during personal sync

Use exact owner/repository entries in GITHUB_PERSONAL_REPO_ALLOWLIST. GitHub rejects incompatible repository-list parameters; the personal sync applies the explicit allowlist.

### No members or points

Verify token permissions, run organization sync, inspect SyncLog, check the frontend API URL, confirm repository availability/tracking, and verify member GitHub login or configured commit email.

### Hydration or nested html error

Only the root App Router layout may render html and body. Route-level layouts must render regular containers and children.

## Engineering decisions

### GitHub membership is authoritative

Manual member creation would drift from the organization. Admin maintains only designation and additional commit email aliases.

### Database-first dashboards

Persisted analytics provide stable results, predictable latency, lower GitHub usage, and reliable historical snapshots.

### Separate sync scopes

Organization and personal access have different credentials, repositories, and failure modes. Separate controls make errors diagnosable and safe.

### Retain deleted-repository history

A deleted GitHub repository does not invalidate contribution evidence. History is retained unless an administrator deliberately hard-deletes it.

### Explicit idea review

Ideas are human-reviewed contributions, so stage, score, reviewer, note, and reference are explicit database fields.

### Compact member analytics

Focused views and pagination preserve full detail without producing an unusable infinite page.

## Documentation map

- doc/ARCHITECTURE.md: runtime architecture, sync behavior, and resilience.
- doc/SCORING_RULES.md: scoring formulas and ranking.
- doc/DEPLOYMENT.md: Neon, Render, Vercel, and rollout.
- doc/UI_UX.md: visual system and responsive behavior.
- doc/REQUIREMENTS_MATRIX.md: requirement verification.
- testing/TEST_PLAN.md: tests and release gates.

## License

See LICENSE.
