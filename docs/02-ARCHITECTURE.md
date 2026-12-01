# 02 — System Architecture

> How the pieces fit together, why each was chosen, and how data moves, especially when the POS is offline.

---

## 1. High-level diagram

```mermaid
flowchart LR
  subgraph Devices["POS devices (Android / iOS)"]
    POS["POS app<br/>React Native + Expo"]
    SQLITE[("Local SQLite<br/>(PowerSync)")]
    PRN["Bluetooth<br/>thermal printer"]
    POS <--> SQLITE
    POS --> PRN
  end

  subgraph Browser["Browser"]
    WEB["Admin Web<br/>React + TypeScript (Vite)"]
  end

  subgraph Netlify["Netlify (free)"]
    STATIC["Static hosting"]
    FN["Node.js functions<br/>(privileged actions)"]
  end

  subgraph Supabase["Supabase (free)"]
    AUTH["Auth<br/>Google SSO + device logins"]
    PG[("Postgres<br/>RLS, triggers, RPCs, pg_cron")]
    API["PostgREST API"]
    STORE["Storage<br/>product images, logos"]
  end

  PS["PowerSync Cloud (free)<br/>sync service"]

  WEB --> STATIC
  WEB --> API
  WEB --> AUTH
  WEB --> FN
  FN --> PG
  FN --> AUTH
  API --> PG

  SQLITE <-- "download (sync rules)" --> PS
  PS <-- "logical replication" --> PG
  POS -- "upload queue → RPC" --> API
  POS --> AUTH
```

**In plain words:**

- The **Admin Web** talks directly to Supabase. Row-level security (RLS) in Postgres decides what each user may see.
- The **POS app** never reads from the server directly. It reads and writes a **local SQLite database**.
  - **Downloads:** PowerSync streams changes from Postgres into that local database.
  - **Uploads:** local changes go into a queue, which the app sends to Supabase when online.
- A few **privileged actions** that need the Supabase secret key (registering a device, setting a PIN) run in **Node.js functions** on Netlify. The secret key never reaches a browser or phone.

---

## 2. Tech stack

| Layer            | Choice                                                                                  | Why                                                           |
| ---------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Language         | **TypeScript** (strict) everywhere                                                      | One language, shared types, fewer bugs                        |
| Monorepo         | **pnpm workspaces + Turborepo**                                                         | Share code between web and mobile; fast cached builds         |
| Admin Web        | **React + Vite**, React Router, TanStack Query, React Hook Form + Zod                   | Fast dev server, well-known tools, typed forms                |
| Web styling      | **Tailwind CSS** + accessible headless components (shadcn/ui pattern)                   | Consistent design tokens, easy to read                        |
| Charts           | **Recharts**                                                                            | Simple React API, enough for dashboards                       |
| Mobile           | **React Native + Expo** (development build, Expo Router)                                | One codebase for Android and iOS; Expo tooling                |
| Mobile styling   | **NativeWind** (Tailwind for React Native)                                              | Same design tokens as web                                     |
| Offline database | **PowerSync React Native SDK** (SQLite)                                                 | Proven offline sync with Supabase; free tier                  |
| Backend          | **Supabase**: Postgres, Auth, Storage, pg_cron                                          | Free tier, SQL for analytics, RLS for security                |
| Server code      | **Node.js** functions on **Netlify**                                                    | Free; commercial use allowed on the free plan (confirm terms) |
| Icons            | **Solar** icon set via Iconify (bundled, works offline)                                 | Requested; consistent line style                              |
| Printing         | ESC/POS over Bluetooth (React Native library) and PDF via `expo-print`                  | Works with common cheap thermal printers                      |
| Testing          | Vitest, React Testing Library, Playwright (web), Jest + RNTL (mobile), pgTAP (database) | Each layer tested with its standard tool                      |
| CI/CD            | **GitHub Actions**                                                                      | Free; see [06-CI-CD.md](06-CI-CD.md)                          |
| Error tracking   | **Sentry** free plan                                                                    | Crash reports from web and mobile                             |

> **Hosting note:** Vercel's free (Hobby) plan is limited to non-commercial use, so we use **Netlify** instead. Re-check both providers' terms before launch.

---

## 3. Monorepo layout

```
store-management-system/
├── apps/
│   ├── web/                  # Admin Web (React + Vite)
│   │   ├── src/
│   │   │   ├── app/          # Routes and layouts
│   │   │   ├── features/     # One folder per feature (products, inventory, sales…)
│   │   │   ├── components/   # Shared UI components
│   │   │   ├── lib/          # Supabase client, helpers
│   │   │   └── main.tsx
│   │   └── netlify/functions/ # Node.js serverless functions
│   └── mobile/               # POS app (Expo + React Native)
│       ├── app/              # Expo Router screens
│       ├── src/
│       │   ├── features/     # checkout, shifts, receipts, sync…
│       │   ├── db/           # PowerSync schema, connector, queries
│       │   ├── printing/     # ESC/POS + PDF receipt builders
│       │   └── components/
│       └── app.config.ts
├── packages/
│   ├── shared/               # Types, Zod schemas, money + tax maths, receipt-number logic
│   ├── design-tokens/        # Colors, spacing, typography (used by Tailwind and NativeWind)
│   └── icons/                # Solar icon wrapper for web and mobile
├── supabase/
│   ├── migrations/           # SQL migrations (numbered, one change per file)
│   ├── tests/                # pgTAP tests for RLS and triggers
│   └── seed.sql              # Demo data for local development
├── powersync/
│   └── sync-rules.yaml       # What each device downloads
├── docs/                     # These documents
└── .github/workflows/        # CI/CD pipelines
```

**Rule:** business maths (totals, tax, discounts, change, receipt numbers) lives **only** in `packages/shared`. Web and mobile import the same functions, and the database re-checks the totals.

---

## 4. Authentication and authorization

### 4.1 People: Google SSO

```mermaid
sequenceDiagram
  participant U as Manager
  participant W as Admin Web
  participant A as Supabase Auth
  participant G as Google
  participant DB as Postgres

  U->>W: Click "Continue with Google"
  W->>A: signInWithOAuth(google)
  A->>G: OAuth redirect
  G-->>A: Verified email
  A->>DB: Insert auth.users row
  DB->>DB: Trigger links user to invited staff record by email
  A-->>W: Session (JWT)
  W->>DB: Query (JWT attached)
  DB-->>W: Only rows RLS allows
```

- **Invite-only.** Anyone can complete Google sign-in, but without a matching **active, invited** `staff_members` row, RLS returns no data and the app shows a "You don't have access" screen.
- Roles live in the database (`staff_branch_roles`), not in the token, so changing a role takes effect immediately.

### 4.2 POS devices: machine login

```mermaid
sequenceDiagram
  participant M as Manager (on tablet)
  participant P as POS app
  participant F as Node function (Netlify)
  participant A as Supabase Auth
  participant DB as Postgres

  M->>P: Sign in with Google (one time)
  P->>F: register-device(branchId, deviceName) + manager JWT
  F->>DB: Check manager role for branch
  F->>A: Create device user (random email + 32-byte password)
  F->>DB: Insert devices row
  F-->>P: Device credentials
  P->>P: Save in secure storage (Keychain / Keystore)
  P->>A: Manager signs out; device signs in with its own credentials
```

- Each device is its **own** Supabase user. RLS limits it to **its branch** and to **POS actions only**.
- **Deactivating** a device in Admin Web blocks that device user and stops sync. On next connect, the app wipes its local data.
- Public sign-ups for email and password logins are **turned off**. Only the Node function can create device users.

### 4.3 Cashiers: PIN on a registered device

- A Manager sets each cashier's PIN in Admin Web.
- A Node function hashes it with **PBKDF2-SHA256** (random salt, high iteration count) and stores only the hash.
- Branch PIN hashes sync to that branch's devices, so PIN unlock **works offline**.
- 5 wrong tries locks that cashier on that device for 5 minutes. Attempts are written to the audit log.
- **Honest trade-off:** a 4–6 digit PIN is weak if someone extracts the device database. PINs only **identify the cashier** on an already-trusted device. They don't give cloud access. Lost devices must be deactivated.

### 4.4 Permission matrix

| Action                          | Owner  |      Manager      | Inventory Clerk | Cashier (PIN) | Device |
| ------------------------------- | :----: | :---------------: | :-------------: | :-----------: | :----: |
| Business settings, branches     |   ✅   |        ❌         |       ❌        |      ❌       |   ❌   |
| Invite staff, assign roles      |   ✅   |  ✅ own branches  |       ❌        |      ❌       |   ❌   |
| Register or deactivate devices  |   ✅   |  ✅ own branches  |       ❌        |      ❌       |   ❌   |
| Products and prices             |   ✅   |        ✅         |       ✅        |      ❌       |  read  |
| Stock adjustments and transfers |   ✅   |        ✅         |       ✅        |      ❌       |   ❌   |
| Make sales                      |   ✅   |        ✅         |       ❌        |      ✅       | write  |
| Refund or void, large discount  |   ✅   | ✅ (PIN override) |       ❌        | request only  | write  |
| Reports and dashboard           | ✅ all |  ✅ own branches  |  stock reports  |   own shift   |   ❌   |
| Audit log                       |   ✅   |  ✅ own branches  |       ❌        |      ❌       |   ❌   |

---

## 5. Offline sync design

### 5.1 Principles

1. **Sales are append-only.** A sale is inserted once and never edited. Refunds are separate rows, so there are no edit conflicts.
2. **Stock is a ledger.** Devices never write a stock quantity. They insert `stock_movements` rows, and a database trigger updates `branch_inventory`.
3. **IDs are created on the device** (UUID v7), so offline records never clash.
4. **Receipt numbers are per device:** `{branchCode}-{deviceCode}-{sequence}`, e.g. `B01-T02-000123`. They're unique without asking the server.
5. **Catalog and settings are server-owned.** Devices only read products, prices, taxes and settings.
6. **The server re-validates** every uploaded sale. If the total or price doesn't match, it **flags** the sale and never rejects it, because the money has already changed hands.

### 5.2 Upload flow

```mermaid
sequenceDiagram
  participant C as Cashier
  participant L as Local SQLite
  participant Q as Upload queue
  participant RPC as record_sale() RPC
  participant DB as Postgres

  C->>L: Complete sale (one local transaction:<br/>sale + items + payments + stock movements)
  L->>Q: PowerSync queues the changes
  Note over Q: Offline? Waits here safely.
  Q->>RPC: Online: send the whole sale as one JSON payload
  RPC->>DB: Insert all rows in one DB transaction (idempotent on sale.id)
  DB->>DB: Triggers: update stock, audit log, daily summary
  RPC-->>Q: OK → remove from queue
  DB-->>L: PowerSync streams updated stock back
```

- **Idempotent:** if the same sale is uploaded twice (e.g. the network dropped before "OK"), the RPC sees the existing `sale.id` and returns success without inserting again.
- **Retries:** failures retry with exponential backoff. After 5 failures the sale shows as **"Needs attention"** on the device and in Admin Web's device status page.

### 5.3 What each device downloads

Defined in `powersync/sync-rules.yaml` (details in [03-DATABASE.md](03-DATABASE.md#7-powersync-sync-rules)):

| Data                                                       | Scope                                                    |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| Products, categories, tax rates, payment methods, settings | All active rows                                          |
| Stock levels, price overrides                              | Device's branch only                                     |
| Staff names, roles, PIN hashes                             | Device's branch only                                     |
| Shifts                                                     | Device's branch: open shifts and the last 30 days        |
| Sales                                                      | Device's branch, last 30 days (for reprints and refunds) |

---

## 6. Server-side logic (all free)

| Where                        | What                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Postgres triggers**        | Update stock from movements, write audit log, maintain daily sales summary, link invited users                            |
| **Postgres functions (RPC)** | `record_sale`, `record_refund`, `close_shift`, report queries                                                             |
| **pg_cron**                  | Nightly: mark sales older than 30 days as not recent (smaller device sync), refresh summaries, check database size        |
| **Node.js on Netlify**       | `register-device`, `deactivate-device`, `set-staff-pin`, `export-report-csv`. Only these use the Supabase **secret key**. |
| **GitHub Actions**           | Nightly backup, keep-alive ping, CI and deploys                                                                           |

---

## 7. Environments

| Environment    | Database                 | Sync                                    | Web                   | Purpose             |
| -------------- | ------------------------ | --------------------------------------- | --------------------- | ------------------- |
| **Local**      | Supabase CLI (Docker)    | PowerSync open-source edition in Docker | `pnpm dev`            | Daily development   |
| **Staging**    | Supabase free project #1 | PowerSync free instance (or Docker)     | Netlify branch deploy | Test before release |
| **Production** | Supabase free project #2 | PowerSync free instance                 | Netlify production    | Live stores         |

Supabase's free plan allows 2 projects, which covers staging and production. Check whether the PowerSync free plan allows a second instance; if it doesn't, staging uses the self-hosted Docker edition.

---

## 8. Security overview

- RLS **enabled on every table**, tested with pgTAP in CI.
- The Supabase **publishable key** is the only key in the apps. The **secret key** lives only in Netlify function environment variables and GitHub secrets.
- All privileged functions check the caller's JWT **and** role before acting.
- Device credentials are stored in **Keychain (iOS) / Keystore (Android)** via `expo-secure-store`.
- Audit log is **insert-only**: no updates or deletes, even for Owners.
- Dependency and secret scanning in CI ([06-CI-CD.md](06-CI-CD.md)).
- Before each release: run `/security-review` in Claude Code against the release branch.

---

## 9. Observability

| Signal                 | Tool                                                      |
| ---------------------- | --------------------------------------------------------- |
| App crashes and errors | Sentry free plan (web + mobile)                           |
| Device sync health     | `devices.last_synced_at`, queued count shown in Admin Web |
| Database size          | Nightly pg_cron check; alert row at 70% of 500 MB         |
| Backup success         | GitHub Actions run status (email on failure)              |
