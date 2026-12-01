# 05 — Epics, Issues and User Stories

> Ready to turn into GitHub issues **after your approval**. Each epic becomes a GitHub issue labelled `epic` with its issues as linked sub-issues.

---

## 1. GitHub setup (proposed)

### Labels

| Group          | Labels                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------- |
| Type           | `epic`, `story`, `task`, `bug`, `chore`, `docs`                                          |
| Area           | `area:web`, `area:mobile`, `area:db`, `area:sync`, `area:auth`, `area:ci`, `area:shared` |
| Priority       | `P0-must`, `P1-should`, `P2-could`                                                       |
| Size           | `size:S` (≤ ½ day), `size:M` (1–2 days), `size:L` (3–5 days)                             |
| Status helpers | `blocked`, `needs-design`, `good-first-issue`                                            |

### Milestones

| Milestone                | Goal                                                                    | Estimate (1 full-stack dev) |
| ------------------------ | ----------------------------------------------------------------------- | --------------------------- |
| **M0 — Foundation**      | Repo, CI, database base, auth working end to end                        | 2 weeks                     |
| **M1 — MVP**             | Sell offline, print receipts, manage catalog and stock, basic dashboard | 6 weeks                     |
| **M2 — Operations**      | Shifts, refunds, transfers, purchasing, full reports                    | 4 weeks                     |
| **M3 — Polish & launch** | Customers, alerts, CSV import/export, hardening, store pilot            | 2 weeks                     |

Estimates are rough and will be re-checked after M0.

### Issue template (story)

```markdown
## User story

As a <role>, I want <capability> so that <benefit>.

## Acceptance criteria

- [ ] Given … when … then …

## Notes

Design / data / links

## Definition of done

- [ ] Code follows docs/07-CODING-STANDARDS.md (typed, documented, readable)
- [ ] Tests added (unit / RLS / e2e as relevant)
- [ ] Docs updated
- [ ] Works offline (mobile stories)
- [ ] Reviewed and merged via PR with green CI
```

---

## 2. Epic overview

| ID  | Epic                                     | Milestone | Priority |
| --- | ---------------------------------------- | --------- | -------- |
| E1  | Foundation & developer experience        | M0        | P0       |
| E2  | Authentication, roles & devices          | M0–M1     | P0       |
| E3  | Business, branch & settings              | M1        | P0       |
| E4  | Product catalog                          | M1        | P0       |
| E5  | Inventory tracking                       | M1–M2     | P0       |
| E6  | POS checkout                             | M1        | P0       |
| E7  | Offline sync                             | M1        | P0       |
| E8  | Receipts & printing                      | M1        | P0       |
| E9  | Shifts & cash management                 | M2        | P0       |
| E10 | Refunds & voids                          | M2        | P0       |
| E11 | Dashboard                                | M1        | P0       |
| E12 | Analytics & reports                      | M2        | P0       |
| E13 | Purchasing & suppliers                   | M2        | P1       |
| E14 | Customers                                | M3        | P1       |
| E15 | Audit log & alerts                       | M1–M3     | P0       |
| E16 | Operations: backups, monitoring, release | M0–M3     | P0       |

---

## 3. Epics and issues

### E1 — Foundation & developer experience

_Goal: a clean, documented monorepo where every PR is checked automatically._

- [ ] E1-1 Set up pnpm + Turborepo monorepo with `apps/web`, `apps/mobile`, `packages/*` `size:M`
- [ ] E1-2 Shared TypeScript strict config, ESLint flat config, Prettier `size:S`
- [ ] E1-3 Husky + lint-staged + commitlint (Conventional Commits) `size:S`
- [ ] E1-4 `packages/design-tokens` wired into Tailwind (web) and NativeWind (mobile) `size:M`
- [ ] E1-5 `packages/icons` Solar icon wrapper for web and mobile `size:S`
- [ ] E1-6 `packages/shared`: money, tax, discount, change maths with 100% unit test coverage `size:M`
- [ ] E1-7 Supabase CLI local setup, first migration, `seed.sql` `size:M`
- [ ] E1-8 CI pipeline: lint, typecheck, test, build (see [06-CI-CD.md](06-CI-CD.md)) `size:M`
- [ ] E1-9 Root README: setup in under 10 minutes `size:S`
- [x] E1-10 Install `modern-web-guidance` and `unslop` (done 2026-12-02); apply them when building UI `size:S`

### E2 — Authentication, roles & devices

- [ ] E2-1 Google OAuth configured in Supabase (local, staging, prod) `size:S`
- [ ] E2-2 Web: "Continue with Google", session handling, sign out `size:M`
- [ ] E2-3 `staff_members`, `staff_branch_roles` tables + RLS helpers + pgTAP tests `size:L`
- [ ] E2-4 Trigger linking first Google sign-in to an invited staff record `size:S`
- [ ] E2-5 "No access" screen for un-invited accounts `size:S`
- [ ] E2-6 Web: role-aware navigation and route guards `size:M`
- [ ] E2-7 Node function `register-device` + device machine login `size:L`
- [ ] E2-8 Mobile: device setup flow (manager Google sign-in → branch → name) `size:L`
- [ ] E2-9 Node function `set-staff-pin` (PBKDF2 hashing) `size:M`
- [ ] E2-10 Mobile: PIN lock screen, auto-lock, 5-try lockout `size:M`
- [ ] E2-11 Mobile: manager PIN override component `size:M`
- [ ] E2-12 Device deactivation + remote wipe on next connect `size:M`

### E3 — Business, branch & settings

- [ ] E3-1 Business profile settings page (name, logo, tax ID, currency, time zone) `size:M`
- [ ] E3-2 Branches CRUD `size:M`
- [ ] E3-3 Tax rates CRUD `size:S`
- [ ] E3-4 Payment methods settings `size:S`
- [ ] E3-5 Discount rules and POS behavior settings `size:S`
- [ ] E3-6 Receipt template editor with live preview `size:M`
- [ ] E3-7 Light / dark theme `size:S` `P1-should`

### E4 — Product catalog

- [ ] E4-1 Categories CRUD with sort order and color `size:M`
- [ ] E4-2 Products list: search, filter, paginate `size:M`
- [ ] E4-3 Product create/edit form with image upload (WebP, ≤ 200 KB) `size:L`
- [ ] E4-4 Price history trigger + view `size:M`
- [ ] E4-5 Branch price overrides `size:M` `P1-should`
- [ ] E4-6 CSV import (with preview and row errors) and export `size:L` `P1-should`

### E5 — Inventory tracking

- [ ] E5-1 `stock_movements` ledger + `apply_stock_movement` trigger + tests `size:M`
- [ ] E5-2 Stock levels page per branch with low-stock filter `size:M`
- [ ] E5-3 Manual adjustment form (reason + note required) `size:M`
- [ ] E5-4 Movement ledger page with filters `size:M`
- [ ] E5-5 Reorder levels per product per branch `size:S`
- [ ] E5-6 Stock counts with variance approval `size:L` `P1-should`
- [ ] E5-7 Branch-to-branch transfers (send, receive) `size:L` `P1-should`

### E6 — POS checkout

- [ ] E6-1 Sell screen layout (tablet landscape + phone portrait) `size:L`
- [ ] E6-2 Local product search (name/SKU), category tabs, favorites `size:M`
- [ ] E6-3 Cart: add, change quantity, remove, line note `size:M`
- [ ] E6-4 Discounts (line and sale, % and fixed) with approval threshold `size:M`
- [ ] E6-5 Payment screen: cash with quick tender, card/e-wallet reference, split payments `size:L`
- [ ] E6-6 Sale complete screen `size:S`
- [ ] E6-7 Offline-safe receipt number generator (per device sequence) `size:S`
- [ ] E6-8 Park and resume carts `size:M` `P1-should`
- [ ] E6-9 Recent sales list + sale detail `size:M`

### E7 — Offline sync

- [ ] E7-1 PowerSync instance + sync rules (staging/prod) `size:M`
- [ ] E7-2 Mobile PowerSync schema and Supabase connector `size:L`
- [ ] E7-3 `record_sale` RPC: idempotent, validates, flags mismatches + pgTAP tests `size:L`
- [ ] E7-4 Upload queue: batch one sale per RPC call, retry with backoff `size:M`
- [ ] E7-5 Sync status pill + sync status screen `size:M`
- [ ] E7-6 Device heartbeat: `last_synced_at`, `pending_upload_count` `size:S`
- [ ] E7-7 Offline test plan: airplane mode for 7 days of simulated sales `size:M`

### E8 — Receipts & printing

- [ ] E8-1 Receipt data model in `packages/shared` `size:S`
- [ ] E8-2 ESC/POS renderer + Bluetooth printer pairing + test print `size:L`
- [ ] E8-3 PDF renderer + share sheet `size:M`
- [ ] E8-4 Reprint from sale detail `size:S`
- [ ] E8-5 Web receipt preview (settings + sale detail) `size:S`

### E9 — Shifts & cash management

- [ ] E9-1 Open shift with float `size:M`
- [ ] E9-2 Pay in / pay out `size:S` `P1-should`
- [ ] E9-3 Close shift: cash count by denomination, variance, `close_shift` RPC `size:M`
- [ ] E9-4 X-report and Z-report (screen + print) `size:M`
- [ ] E9-5 Web: shifts list with variance filter `size:M`

### E10 — Refunds & voids

- [ ] E10-1 Void before payment (with approval if configured) `size:S`
- [ ] E10-2 Refund flow on POS: select items/qty, reason, restock, manager PIN `size:L`
- [ ] E10-3 `record_refund` RPC with quantity checks + tests `size:M`
- [ ] E10-4 Web: refund details on sale page `size:S`

### E11 — Dashboard

- [ ] E11-1 KPI cards with comparison to the same day last week `size:M`
- [ ] E11-2 Sales trend chart (7/30/90 d, per branch) `size:M`
- [ ] E11-3 Top products and low-stock widgets `size:S`
- [ ] E11-4 Device status widget `size:S`
- [ ] E11-5 Open shifts and variance widget `size:S` `P1-should`

### E12 — Analytics & reports

- [ ] E12-1 Report page shell: date range, branch, CSV export `size:M`
- [ ] E12-2 Sales by period `size:S`
- [ ] E12-3 Sales by product and category with margin `size:M`
- [ ] E12-4 Sales by cashier `size:S`
- [ ] E12-5 Payment methods `size:S`
- [ ] E12-6 Refunds & voids `size:S`
- [ ] E12-7 Tax summary `size:S`
- [ ] E12-8 Hourly heatmap `size:M` `P1-should`
- [ ] E12-9 Inventory valuation `size:S` `P1-should`

### E13 — Purchasing & suppliers `P1-should`

- [ ] E13-1 Suppliers CRUD `size:S`
- [ ] E13-2 Purchase orders: create, send, cancel `size:M`
- [ ] E13-3 Receive goods (partial or full) → stock movements and cost update `size:M`

### E14 — Customers `P1-should`

- [ ] E14-1 Customers CRUD (web) `size:S`
- [ ] E14-2 Attach customer to sale on POS `size:M`
- [ ] E14-3 Customer purchase history `size:S`
- [ ] E14-4 Loyalty points `size:M` `P2-could`

### E15 — Audit log & alerts

- [ ] E15-1 `audit_log` table (insert-only) + triggers on sensitive tables `size:M`
- [ ] E15-2 Audit log page with filters `size:M`
- [ ] E15-3 `system_alerts` + bell menu in web `size:M` `P1-should`
- [ ] E15-4 pg_cron jobs: stale devices, DB size, `is_recent` cleanup `size:S`

### E16 — Operations: backups, monitoring, release

- [ ] E16-1 Nightly encrypted backup workflow + documented restore drill `size:M`
- [ ] E16-2 Keep-alive workflow `size:S`
- [ ] E16-3 Sentry for web and mobile `size:S`
- [ ] E16-4 Staging and production Supabase projects + migration workflow `size:M`
- [ ] E16-5 Netlify deploys (preview per PR, production on `main`) `size:S`
- [ ] E16-6 Mobile release: Android APK + iOS TestFlight via EAS `size:M`
- [ ] E16-7 Security pass: `/security-review` + fix findings before launch `size:M`
- [ ] E16-8 Pilot in one branch, collect feedback `size:M`

---

## 4. Admin user stories (Owner & Branch Manager)

### US-01 Sign in with Google

**As an** Owner, **I want** to sign in with my Google account **so that** I don't manage another password.

- [ ] Given I'm an invited, active staff member, when I click "Continue with Google" and approve, then I land on the Dashboard.
- [ ] Given my Google email was never invited, when I sign in, then I see "You don't have access. Ask your store owner to invite you." and no data loads.
- [ ] Given I was deactivated, when my session refreshes, then I'm signed out and see the no-access screen.

### US-02 Invite staff

**As an** Owner or Manager, **I want** to invite staff by email and give them roles per branch **so that** each person only sees what they need.

- [ ] Given I'm on Staff → Invite, when I enter a name, optional email, branch and role and save, then the person appears as "Invited".
- [ ] Managers can only assign roles in their own branches; the Owner can assign any.
- [ ] A cashier can be created without an email (PIN-only).
- [ ] The action is written to the audit log.

### US-03 Set or reset a cashier PIN

**As a** Manager, **I want** to set a cashier's PIN **so that** they can unlock the POS.

- [ ] PIN must be 4–6 digits; trivial PINs (`0000`, `1234`) are rejected.
- [ ] The PIN is shown once while typing and never stored or displayed in plain text.
- [ ] After saving, branch devices receive the new PIN on next sync; the old PIN stops working.
- [ ] Audit log records who reset whose PIN (never the PIN itself).

### US-04 Register a POS device

**As a** Manager, **I want** to set up a new tablet for my branch **so that** cashiers can start selling.

- [ ] Given a fresh install, when I sign in with Google and choose my branch and a device name, then the device gets a code (e.g. `T03`) and shows the PIN lock screen.
- [ ] The device appears in Admin Web → Devices as "Active, synced just now".
- [ ] I can't register devices for branches I don't manage.

### US-05 Deactivate a lost device

**As a** Manager, **I want** to deactivate a device **so that** a lost or stolen tablet can't sell or see data.

- [ ] Confirm dialog names the device and explains the effect.
- [ ] After deactivation, the device can't upload or download.
- [ ] If the device reconnects, it wipes local data and returns to the welcome screen.
- [ ] Unsynced sales on that device are listed as "lost on deactivated device" in the device page if known.

### US-06 Manage products

**As an** Owner or Inventory Clerk, **I want** to add and edit products **so that** the POS shows the right items and prices.

- [ ] Required: name, SKU (unique), category, price, tax rate. Optional: cost, image, favorite.
- [ ] Changing a price writes price history and an audit entry.
- [ ] Changes reach online POS devices within 1 minute.
- [ ] Deactivated products disappear from the POS but remain in old sales and reports.

### US-07 Adjust stock

**As an** Inventory Clerk, **I want** to record damaged or found stock **so that** stock levels stay accurate.

- [ ] I pick branch, product, quantity (+/−) and reason; a note is required.
- [ ] Stock level updates immediately and the movement appears in the ledger with my name.

### US-08 See today's business at a glance

**As an** Owner, **I want** a dashboard of today's sales across branches **so that** I know how the business is doing.

- [ ] KPI cards show revenue, transactions, average basket and items sold, with % change vs the same weekday last week.
- [ ] The branch switcher filters every widget.
- [ ] Sales uploaded late from offline devices are included once synced; the device widget shows any still queued.

### US-09 Run and export reports

**As an** Owner, **I want** to run sales, product, cashier, payment and tax reports for any date range **so that** I can make decisions and give data to my accountant.

- [ ] Date range presets: Today, Yesterday, This week, Last week, This month, Last month, Custom.
- [ ] Every report exports to CSV with the same columns shown on screen.
- [ ] Managers only see their branches.

### US-10 Review sales that need attention

**As a** Manager, **I want** to see sales flagged by the server **so that** I can catch pricing mistakes or tampering.

- [ ] Sales list has a "Needs review" filter with the reason.
- [ ] I can mark a flagged sale as reviewed with a comment (audit logged).

### US-11 Monitor shifts and cash variance

**As a** Manager, **I want** to see each closed shift's expected vs counted cash **so that** I can follow up on shortages.

- [ ] Shifts list shows cashier, device, times, expected, counted and variance.
- [ ] Variances above the threshold are highlighted and create an alert.

### US-12 Check device sync health

**As a** Manager, **I want** to see when each device last synced and how many sales are waiting **so that** I know nothing is lost.

- [ ] Devices page shows last sync time, queued count, app version, status.
- [ ] Devices not synced for 24 h show a warning and raise an alert.

### US-13 Configure business and receipts

**As an** Owner, **I want** to set the business details and receipt layout **so that** receipts are correct and branded.

- [ ] Logo, header, footer, tax ID and return policy appear in the live preview as I type.
- [ ] Saved settings reach POS devices on next sync.

### US-14 Read the audit log

**As an** Owner, **I want** an unchangeable log of sensitive actions **so that** I can investigate problems.

- [ ] Filter by person, branch, action type and date.
- [ ] Each entry shows before and after values.
- [ ] No one, including the Owner, can edit or delete entries.

---

## 5. Key cashier stories (POS)

### US-20 Unlock with my PIN

**As a** Cashier, **I want** to tap my name and enter my PIN **so that** my sales are recorded under me.

- [ ] Works with no internet.
- [ ] After 5 wrong attempts I'm locked out for 5 minutes and the attempt is logged.

### US-21 Sell without internet

**As a** Cashier, **I want** to complete sales when the internet is down **so that** customers aren't kept waiting.

- [ ] The full sale flow works in airplane mode.
- [ ] The header shows "Offline · n queued".
- [ ] When the connection returns, queued sales upload automatically with no action from me.

### US-22 Find products without a scanner

**As a** Cashier, **I want** to find products by typing part of the name or SKU, or tapping a category or favorite **so that** checkout is fast.

- [ ] Results update with every keystroke in under 100 ms.
- [ ] Favorites tab is the default view.

### US-23 Take cash and give correct change

**As a** Cashier, **I want** quick-tender buttons and an automatic change amount **so that** I don't make mistakes.

- [ ] Change is shown in large text.
- [ ] Charge can't complete until payments cover the total.

### US-24 Print or share a receipt

**As a** Cashier, **I want** to print or share a receipt **so that** the customer has proof of purchase.

- [ ] If the printer is unavailable, the sale is still saved and I can share a PDF instead.

### US-25 Close my shift

**As a** Cashier, **I want** to count my drawer and close my shift **so that** the manager knows if cash is short.

- [ ] I enter counts by denomination; the app shows counted, expected and variance.
- [ ] A Z-report prints after closing.
