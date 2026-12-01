# @sms/web: Admin Web

React + TypeScript app (Vite) for Owners, Branch Managers and Inventory Clerks.

| Command                            | What it does                  |
| ---------------------------------- | ----------------------------- |
| `pnpm --filter @sms/web dev`       | Start the dev server          |
| `pnpm --filter @sms/web build`     | Production build into `dist/` |
| `pnpm --filter @sms/web typecheck` | Type-check without building   |

Planned structure (see [docs/02-ARCHITECTURE.md](../../docs/02-ARCHITECTURE.md#3-monorepo-layout)):

```
src/
├── app/         # Routes and layouts
├── features/    # One folder per feature
├── components/  # Shared UI components
└── lib/         # Supabase client, helpers
```
