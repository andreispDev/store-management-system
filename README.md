# Store Management System

A store management system with an **offline-first POS terminal**, for one business with many branches.

- **Admin Web:** React + TypeScript. Manage products, stock, staff, devices, reports and settings.
- **POS app:** React Native + Expo for Android and iPhone. Keeps selling with no internet and syncs when back online.
- **Backend:** Supabase (Postgres, Google sign-in, storage), PowerSync (offline sync) and Node.js functions.
- **Runs on free tiers.**

> **Status:** foundation (milestone M0). The monorepo, tooling and shared business maths are in place; features come next. Work is tracked in [Issues](../../issues) and on the project board.

## Quick start

Requires **Node.js 24+** and **pnpm** (`npm install -g pnpm`).

```sh
pnpm install        # install everything
pnpm check          # lint, typecheck, test and build all packages
pnpm --filter @sms/web dev      # Admin Web dev server
pnpm --filter @sms/mobile dev   # POS app (Expo)
```

| Folder            | What it is                                                                |
| ----------------- | ------------------------------------------------------------------------- |
| `apps/web`        | Admin Web (React + Vite)                                                  |
| `apps/mobile`     | POS app (React Native + Expo)                                             |
| `packages/shared` | Money, tax, discount and sale-total rules used by both apps (100% tested) |

Commits must follow [Conventional Commits](https://www.conventionalcommits.org) (e.g. `feat(pos): add cart`); a git hook checks this.

## Documentation

Start with **[docs/README.md](docs/README.md)**. It links the full plan:

|                                                 |                                         |
| ----------------------------------------------- | --------------------------------------- |
| [PRD](docs/01-PRD.md)                           | Goals, roles, features, success metrics |
| [Architecture](docs/02-ARCHITECTURE.md)         | System design, sign-in, offline sync    |
| [Database](docs/03-DATABASE.md)                 | Tables, security rules, sync rules      |
| [UI & UX](docs/04-UI-UX.md)                     | Screens, flows, design tokens, icons    |
| [Epics & stories](docs/05-EPICS-AND-STORIES.md) | Work breakdown and user stories         |
| [CI/CD](docs/06-CI-CD.md)                       | Pipeline, backups, security scanning    |
| [Coding standards](docs/07-CODING-STANDARDS.md) | How we keep the code readable           |

## Developer tools

This project uses the [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) agent skill. The version is pinned in `skills-lock.json`. Install it once per machine:

```sh
npx modern-web-guidance@latest install
```

## License

Not yet decided.
