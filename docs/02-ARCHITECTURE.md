# 02 — System Architecture

> How the pieces fit together, why each was chosen, and how data moves, especially when the phone is offline. Sized for **one small store run by its Owner** on a phone and/or a desktop.

---

## 1. High-level diagram

```mermaid
flowchart LR
  subgraph Phone["Owner's phone (Android / iPhone)"]
    APP["Phone app<br/>React Native + Expo"]
    SQLITE[("Local SQLite<br/>(PowerSync)")]
    APP <--> SQLITE
  end

  subgraph Desktop["Desktop browser"]
    WEB["Web app<br/>React + TypeScript (Vite)"]
  end

  subgraph Netlify["Netlify (free)"]
    STATIC["Static hosting"]
  end

  subgraph Supabase["Supabase (free)"]
    AUTH["Auth<br/>Google sign-in"]
    PG[("Postgres<br/>RLS, triggers, RPCs, pg_cron")]
    API["PostgREST API"]
    STORE["Storage<br/>product photos, logo"]
  end

  PS["PowerSync Cloud (free)<br/>sync service"]

  WEB --> STATIC
  WEB --> API
  WEB --> AUTH
  API --> PG

  SQLITE <-- "download (sync rules)" --> PS
  PS <-- "logical replication" --> PG
  APP -- "upload queue → RPC" --> API
  APP --> AUTH
```

**In plain words:**

- The **web app** talks directly to Supabase. Row-level security (RLS) in Postgres makes sure only the Owner's account sees any data.
- The **phone app** never reads from the server directly. It reads and writes a **local SQLite database**.
  - **Downloads:** PowerSync streams changes from Postgres into that local database.
  - **Uploads:** local changes go into a queue, which the app sends to Supabase when online.
- There is **no server code with secret keys**. Everything the apps need is allowed by RLS for the Owner, and the rest runs inside Postgres (triggers, functions, pg_cron).
- There is **no hardware** to talk to: receipts are images or PDFs shared through the phone's share sheet or downloaded in the browser.

---

## 2. Tech stack

| Layer            | Choice                                                                                                                | Why                                                   |
| ---------------- | --------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Language         | **TypeScript** (strict) everywhere                                                                                    | One language, shared types, fewer bugs                |
| Monorepo         | **pnpm workspaces + Turborepo**                                                                                       | Share code between web and mobile; fast cached builds |
| Web app          | **React + Vite**, React Router, TanStack Query, React Hook Form + Zod                                                 | Fast dev server, well-known tools, typed forms        |
| Web styling      | **Tailwind CSS** + accessible headless components (shadcn/ui pattern)                                                 | Consistent design tokens, easy to read                |
| Charts           | **Recharts**                                                                                                          | Simple React API, enough for a small dashboard        |
| Phone app        | **React Native + Expo** (development build, Expo Router)                                                              | One codebase for Android and iOS; Expo tooling        |
| Phone styling    | **NativeWind** (Tailwind for React Native)                                                                            | Same design tokens as web                             |
| Offline database | **PowerSync React Native SDK** (SQLite)                                                                               | Proven offline sync with Supabase; free tier          |
| Backend          | **Supabase**: Postgres, Auth, Storage, pg_cron                                                                        | Free tier, SQL for reports, RLS for security          |
| Icons            | **Solar** icon set via Iconify (bundled, works offline)                                                               | Requested; consistent line style                      |
| Receipts         | Receipt as an image (`react-native-view-shot`) or PDF (`expo-print`), shared with `expo-sharing`; web downloads a PDF | No printer needed; works with Messenger, Viber, email |
| Testing          | Vitest, React Testing Library, Playwright (web), Jest + RNTL (mobile), pgTAP (database)                               | Each layer tested with its standard tool              |
| CI/CD            | **GitHub Actions**                                                                                                    | Free; see [06-CI-CD.md](06-CI-CD.md)                  |
| Error tracking   | **Sentry** free plan                                                                                                  | Crash reports from web and mobile                     |

> **Hosting note:** Vercel's free (Hobby) plan is limited to non-commercial use, so we use **Netlify** instead. Re-check both providers' terms before launch.

---

## 3. Monorepo layout

```
store-management-system/
├── apps/
│   ├── web/                  # Web app (React + Vite)
│   │   └── src/
│   │       ├── app/          # Routes and layouts
│   │       ├── features/     # One folder per feature (sell, products, stock, utang, reports…)
│   │       ├── components/   # Shared UI components
│   │       ├── lib/          # Supabase client, helpers
│   │       └── main.tsx
│   └── mobile/               # Phone app (Expo + React Native)
│       ├── app/              # Expo Router screens
│       └── src/
│           ├── features/     # sell, utang, stock, receipts, sync…
│           ├── db/           # PowerSync schema, connector, queries
│           └── components/
├── packages/
│   ├── shared/               # Types, Zod schemas, money + tax maths, tingi, receipt numbers
│   ├── design-tokens/        # Colors, spacing, typography (used by Tailwind and NativeWind)
│   └── icons/                # Solar icon wrapper for web and mobile
├── supabase/
│   ├── migrations/           # SQL migrations (numbered, one change per file)
│   ├── tests/                # pgTAP tests for RLS and triggers
│   └── seed.sql              # Demo store for local development
├── powersync/
│   └── sync-rules.yaml       # What the phone downloads
├── docs/                     # These documents
└── .github/workflows/        # CI/CD pipelines
```

**Rule:** business maths (totals, tax, Senior/PWD discount, change, tingi conversion, receipt numbers) lives **only** in `packages/shared`. Web and mobile import the same functions, and the database re-checks the totals.

---

## 4. Sign-in and access

```mermaid
sequenceDiagram
  participant O as Owner
  participant App as Web or phone app
  participant A as Supabase Auth
  participant G as Google
  participant DB as Postgres

  O->>App: Tap "Continue with Google"
  App->>A: Sign in with Google
  A->>G: OAuth
  G-->>A: Verified email
  A->>DB: Insert auth.users row
  DB->>DB: Trigger links the login to the store's Owner record (same email, Google-verified)
  A-->>App: Session (JWT)
  App->>DB: Query (JWT attached)
  DB-->>App: Store data, only for the Owner
```

- **Owner only.** The store has one Owner record with one email, set during setup (see [setup/google-sign-in.md](setup/google-sign-in.md)). Anyone can finish Google sign-in, but without the matching, Google-verified Owner record, RLS returns nothing and the app shows "You don't have access".
- **Only Google-verified logins are linked.** Email and password sign-ups are turned off in hosted projects, and even a local email login with the Owner's address is never linked.
- **Phone:** the app signs in with Google once and keeps its session in secure storage (Keychain / Keystore via `expo-secure-store`). It keeps working offline; the session refreshes when online.
- **Lost phone:** signing out everywhere from the web app revokes the phone's session; the app wipes its local data on next connect.

---

## 5. Offline sync design

### 5.1 Principles

1. **Sales are append-only.** A sale is inserted once and never edited. Refunds and voids are separate rows, so there are no edit conflicts.
2. **Stock is a ledger.** Apps never write a stock quantity. They insert `stock_movements` rows, and a database trigger updates `product_stock`.
3. **Utang is a ledger.** Credit sales and payments are `utang_entries` rows; the balance is their sum.
4. **IDs are created on the device** (UUID v7), so offline records never clash.
5. **Receipt numbers are per device:** `{deviceCode}-{sequence}`, e.g. `P1-000123` (phone 1) or `W1-000045` (web). A device gets its short code the first time it signs in. Unique without asking the server.
6. **The server re-validates** every uploaded sale. If the total doesn't match the shared maths, it **flags** the sale and never rejects it, because the money has already changed hands.

### 5.2 Upload flow

```mermaid
sequenceDiagram
  participant O as Owner
  participant L as Local SQLite
  participant Q as Upload queue
  participant RPC as record_sale() RPC
  participant DB as Postgres

  O->>L: Complete sale (one local transaction:<br/>sale + items + payments + stock movements + utang entry)
  L->>Q: PowerSync queues the changes
  Note over Q: Offline? Waits here safely.
  Q->>RPC: Online: send the whole sale as one JSON payload
  RPC->>DB: Insert all rows in one DB transaction (idempotent on sale.id)
  DB->>DB: Triggers: update stock, history, daily summary
  RPC-->>Q: OK → remove from queue
  DB-->>L: PowerSync streams updated stock back
```

- **Idempotent:** if the same sale is uploaded twice (e.g. the network dropped before "OK"), the RPC sees the existing `sale.id` and returns success without inserting again.
- **Retries:** failures retry with exponential backoff. After 5 failures the sale shows as **"Needs attention"** on the phone.

### 5.3 What the phone downloads

Defined in `powersync/sync-rules.yaml` (details in [03-DATABASE.md](03-DATABASE.md#6-powersync-sync-rules)). One small store's data is small, so the phone gets:

| Data                                        | Scope        |
| ------------------------------------------- | ------------ |
| Store settings, categories, products, stock | All          |
| Utang customers and their entries           | All          |
| Sales, items and payments                   | Last 90 days |
| Its own device row (code, receipt sequence) | Own          |

### 5.4 Web app and offline

In v1 the web app reads and writes Supabase directly and needs internet. If the store sells mainly from a desktop with unreliable internet, the web app can later use the **PowerSync web SDK** (IndexedDB) with the same sync rules (PRD P11).

---

## 6. Server-side logic (all free)

| Where                        | What                                                                                               |
| ---------------------------- | -------------------------------------------------------------------------------------------------- |
| **Postgres triggers**        | Update stock from movements, write the history log, maintain daily summaries, link the Owner login |
| **Postgres functions (RPC)** | `record_sale`, `record_refund`, `record_utang_payment`, report queries                             |
| **pg_cron**                  | Nightly: refresh summaries, check database size                                                    |
| **GitHub Actions**           | Nightly backup, keep-alive ping, CI and deploys                                                    |

No Node.js functions are needed: there's no privileged action that the Owner can't do under RLS. CSV export runs in the browser.

---

## 7. Environments

| Environment    | Database                 | Sync                                    | Web                   | Purpose             |
| -------------- | ------------------------ | --------------------------------------- | --------------------- | ------------------- |
| **Local**      | Supabase CLI (Docker)    | PowerSync open-source edition in Docker | `pnpm dev`            | Daily development   |
| **Staging**    | Supabase free project #1 | PowerSync free instance (or Docker)     | Netlify branch deploy | Test before release |
| **Production** | Supabase free project #2 | PowerSync free instance                 | Netlify production    | The live store      |

Supabase's free plan allows 2 projects, which covers staging and production. Check whether the PowerSync free plan allows a second instance; if it doesn't, staging uses the self-hosted Docker edition.

---

## 8. Security overview

- RLS **enabled on every table**, tested with pgTAP in CI. Every policy reduces to "is this the store's Owner?".
- The Supabase **publishable key** is the only key in the apps. The **secret key** is never used by the apps; it lives only in GitHub secrets for backups.
- The phone's session is stored in **Keychain (iOS) / Keystore (Android)** via `expo-secure-store`.
- The history log is **insert-only**: no updates or deletes.
- Dependency and secret scanning in CI ([06-CI-CD.md](06-CI-CD.md)).
- Before each release: run `/security-review` in Claude Code against the release branch.

---

## 9. Observability

| Signal                 | Tool                                                     |
| ---------------------- | -------------------------------------------------------- |
| App crashes and errors | Sentry free plan (web + mobile)                          |
| Phone sync health      | `devices.last_synced_at`, waiting count on the dashboard |
| Database size          | Nightly pg_cron check; alert at 70% of 500 MB            |
| Backup success         | GitHub Actions run status (email on failure)             |
