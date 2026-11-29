# Deployment

## Neon and Render backend

Create a Neon PostgreSQL database and retain the existing `DATABASE_URL` and `DIRECT_URL` values. In Render, create a Node web service rooted at `backend`, run `npm install && npx prisma generate && npx prisma db push && npm run build`, and start with `npm start`. Set `PORT` (Render supplies it), `GITHUB_TOKEN`, `GITHUB_ORG`, `ADMIN_SECRET_KEY`, `FRONTEND_URL`, and `TZ=Asia/Dhaka`. For personal repositories, set `GITHUB_PERSONAL_REPO_TOKEN` and `GITHUB_PERSONAL_REPO_ALLOWLIST` as a comma-separated list of exact `owner/repository` names. The service binds to `0.0.0.0` and exposes `/api/health`.

The local workspace keeps the configured `GITHUB_TOKEN`, `GITHUB_PERSONAL_REPO_TOKEN`, `GITHUB_PERSONAL_REPO_ALLOWLIST`, and `ADMIN_SECRET_KEY` private. For deployment, provide those values through Render's secret environment variables; never commit them to source control. `GITHUB_TOKEN` and `GITHUB_ORG` are required before running an organization sync; personal sync requires both the personal repository token and its allowlist.

For complete activity ingestion, each GitHub token must have read access to repository metadata, contents, pull requests/reviews, and issues/comments for the repositories it is responsible for. Without the relevant read permission, the sync records a partial result instead of fabricating missing activity.

## Vercel frontend

Import the repository into Vercel with root directory `frontend`. Build with `npm run build` and set `NEXT_PUBLIC_API_URL` to the Render API URL including `/api`. Add the Vercel origin to `FRONTEND_URL`.

Run an admin full backfill after the first deployment, then review the sync log before relying on financial exports.

After deployment, run an initial full sync from `/admin`. GitHub organization members are imported automatically. Use the Team mapping tab only to maintain designation and additional commit emails.

The CSV export is aggregated per active member for the requested period and includes merit points, reconciled percentage share, merged PR count, direct commit count, issue count, and GitHub identity.
