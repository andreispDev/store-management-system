# 06 — CI/CD Pipeline

> GitHub Actions on the free plan. Nothing here is created until you approve it (epic E1-8 and E16).

---

## 1. Overview

```mermaid
flowchart LR
  PR[Pull request] --> CI[ci.yml<br/>lint · typecheck · test · build · DB tests]
  PR --> SEC[security.yml<br/>secrets · dependencies · static analysis]
  PR --> PREV[Netlify preview deploy]
  CI --> MERGE{Merge to main}
  SEC --> MERGE
  MERGE --> WEB[Netlify production deploy]
  MERGE --> STG[db-migrate.yml → staging]
  STG --> PROD[db-migrate.yml → production<br/>manual trigger]
  TAG[Tag mobile-v*] --> MOB[mobile-release.yml<br/>EAS build Android + iOS]
  CRON1[Nightly] --> BK[backup.yml]
  CRON2[Every 3 days] --> KA[keepalive.yml]
```

### Branching

- `main` is always releasable and **protected**: PR required, CI green, no direct pushes.
- Short-lived feature branches: `feat/e6-3-cart`, `fix/receipt-rounding`.
- **Conventional Commits** (`feat:`, `fix:`, `docs:`, `chore:`…), checked by commitlint.
- Squash-merge so each PR is one readable commit on `main`.

---

## 2. Workflows

| File                 | Trigger                                           | What it does                                                                                                           | Free-tier note                                                                                                    |
| -------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `ci.yml`             | Every PR and push to `main`                       | Install (cached) → lint → typecheck → unit tests → build web → start local Supabase → run migrations → pgTAP RLS tests | ~6–8 min per run                                                                                                  |
| `security.yml`       | Every PR + weekly                                 | Gitleaks (secrets), `pnpm audit`, OSV-Scanner, Semgrep CE (static analysis), **CodeQL** (JavaScript/TypeScript)        | Repo is public, so CodeQL is free                                                                                 |
| `db-migrate.yml`     | Push to `main` (staging); manual run (production) | `supabase db push` against the target project                                                                          | Required reviewers on environments are free only for public repos; on private, production runs via manual trigger |
| `mobile-release.yml` | Tag `mobile-v*` or manual                         | EAS build for Android (APK/AAB) and iOS (TestFlight)                                                                   | EAS free build quota is limited; fall back to `eas build --local`                                                 |
| `backup.yml`         | Nightly 01:00 UTC + manual                        | Dump roles, schema and data → encrypt → upload as private artifact (14-day retention)                                  | Uses ~1 min/night                                                                                                 |
| `keepalive.yml`      | Every 3 days                                      | One tiny read request to production so Supabase never pauses                                                           | Scheduled workflows stop after 60 days of no repo activity on public repos                                        |

**Web deploys** use **Netlify's GitHub integration** (preview per PR, production on `main`). This uses no GitHub Actions minutes.

---

## 3. `ci.yml` (draft)

```yaml
# Runs on every pull request. All jobs must pass before merging.
name: CI

on:
  pull_request:
  push:
    branches: [main]

concurrency:
  group: ci-${{ github.ref }}
  cancel-in-progress: true # Save minutes: stop old runs when new commits arrive

jobs:
  checks:
    name: Lint, typecheck, test, build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 24
          cache: pnpm
      - run: pnpm install --frozen-lockfile
      - run: pnpm turbo run lint typecheck test build --filter=...[origin/main]
        # --filter: only check packages changed in this PR (and what depends on them)

  database:
    name: Migrations and RLS tests
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: supabase/setup-cli@v1
      - run: supabase start # Local Postgres in Docker
      - run: supabase db reset # Apply all migrations + seed
      - run: supabase test db # pgTAP tests in supabase/tests
```

## 4. `backup.yml` (draft)

```yaml
# Nightly encrypted backup of the production database.
# Supabase's free plan has no backups, so this job is our safety net.
name: Nightly backup

on:
  schedule:
    - cron: '0 1 * * *'
  workflow_dispatch:

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - uses: supabase/setup-cli@v1
      - name: Dump database
        env:
          DB_URL: ${{ secrets.PROD_DB_URL }}
        run: |
          supabase db dump --db-url "$DB_URL" -f roles.sql --role-only
          supabase db dump --db-url "$DB_URL" -f schema.sql
          supabase db dump --db-url "$DB_URL" -f data.sql --use-copy --data-only
      - name: Encrypt
        env:
          BACKUP_PASSPHRASE: ${{ secrets.BACKUP_PASSPHRASE }}
        run: |
          tar czf backup.tgz roles.sql schema.sql data.sql
          gpg --batch --yes --pinentry-mode loopback \
              --passphrase "$BACKUP_PASSPHRASE" -c backup.tgz
      - uses: actions/upload-artifact@v4
        with:
          name: db-backup-${{ github.run_id }}
          path: backup.tgz.gpg
          retention-days: 14
```

**Restore drill:** once a month, restore the latest backup into the local Supabase and run the smoke tests. The steps go in `docs/runbooks/restore.md` (epic E16-1).

---

## 5. Security scanning: free options vs `claude-code-security-review`

| Tool                                            | Cost                                            | Runs in                                                |
| ----------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------ |
| Gitleaks CLI                                    | Free                                            | `security.yml`                                         |
| `pnpm audit`                                    | Free                                            | `security.yml`                                         |
| OSV-Scanner                                     | Free                                            | `security.yml`                                         |
| Semgrep Community Edition                       | Free                                            | `security.yml`                                         |
| Dependabot alerts + version updates             | Free                                            | GitHub settings                                        |
| CodeQL                                          | Free for **public** repos only                  | `security.yml` (if public)                             |
| `anthropics/claude-code-security-review` Action | **Needs an Anthropic API key (billed per use)** | Not enabled; can be added later if you accept the cost |
| `/security-review` in Claude Code               | Included in your Claude plan                    | Run manually before each release (epic E16-7)          |

---

## 6. Secrets (GitHub → Settings → Secrets)

| Secret                                               | Used by                                   |
| ---------------------------------------------------- | ----------------------------------------- |
| `STAGING_DB_URL`, `PROD_DB_URL`                      | db-migrate, backup                        |
| `SUPABASE_ACCESS_TOKEN`                              | db-migrate                                |
| `PROD_SUPABASE_URL`, `PROD_SUPABASE_PUBLISHABLE_KEY` | keepalive                                 |
| `BACKUP_PASSPHRASE`                                  | backup (also stored offline by the Owner) |
| `EXPO_TOKEN`                                         | mobile-release                            |
| `SENTRY_AUTH_TOKEN`                                  | source-map upload                         |

The Supabase **secret key** goes only in **Netlify environment variables** (for Node functions), never in GitHub workflow logs or the apps.

---

## 7. Pull request checklist (`.github/pull_request_template.md`)

```markdown
## What and why

Closes #

## How to test

## Checklist

- [ ] Follows docs/07-CODING-STANDARDS.md
- [ ] Tests added or updated
- [ ] New tables have RLS + pgTAP tests
- [ ] Mobile changes tested offline (airplane mode)
- [ ] Docs updated
- [ ] No secrets or real customer data
```
