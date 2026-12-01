# Store Management System

A store management system with an **offline-first POS terminal**, for one business with many branches.

- **Admin Web:** React + TypeScript. Manage products, stock, staff, devices, reports and settings.
- **POS app:** React Native + Expo for Android and iPhone. Keeps selling with no internet and syncs when back online.
- **Backend:** Supabase (Postgres, Google sign-in, storage), PowerSync (offline sync) and Node.js functions.
- **Runs on free tiers.**

> **Status:** planning. No application code yet. Work is tracked in [Issues](../../issues) and on the project board.

## Documentation

Start with **[docs/README.md](docs/README.md)**. It links the full plan:

| | |
|---|---|
| [PRD](docs/01-PRD.md) | Goals, roles, features, success metrics |
| [Architecture](docs/02-ARCHITECTURE.md) | System design, sign-in, offline sync |
| [Database](docs/03-DATABASE.md) | Tables, security rules, sync rules |
| [UI & UX](docs/04-UI-UX.md) | Screens, flows, design tokens, icons |
| [Epics & stories](docs/05-EPICS-AND-STORIES.md) | Work breakdown and user stories |
| [CI/CD](docs/06-CI-CD.md) | Pipeline, backups, security scanning |
| [Coding standards](docs/07-CODING-STANDARDS.md) | How we keep the code readable |

## Developer tools

This project uses the [Modern Web Guidance](https://github.com/GoogleChrome/modern-web-guidance) agent skill. The version is pinned in `skills-lock.json`. Install it once per machine:

```sh
npx modern-web-guidance@latest install
```

## License

Not yet decided.
