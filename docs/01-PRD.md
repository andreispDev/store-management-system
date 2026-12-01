# 01 — Product Requirements Document (PRD)

> **Product:** Store Management System (SMS) with POS terminal
> **Status:** Draft v0.1 — for review
> **Last updated:** 2026-12-02

---

## 1. Summary

A store management system for **one business that runs several branches**. It has two apps:

| App              | Who uses it                              | Platform                               | Works offline?                                                                |
| ---------------- | ---------------------------------------- | -------------------------------------- | ----------------------------------------------------------------------------- |
| **Admin Web**    | Owner, Branch Managers, Inventory Clerks | Browser (React + TypeScript)           | No, needs internet                                                            |
| **POS Terminal** | Cashiers, Branch Managers                | Android and iPhone/iPad (React Native) | **Yes**: sells, prints receipts and tracks stock with no internet, then syncs |

Both apps share one **Supabase** backend (Postgres database, Google sign-in, file storage). **PowerSync** keeps a local copy of the data on each POS device and syncs it when the internet returns.

### Hard constraints

1. **Free tiers only.** The one paid exception is the Apple Developer account ($99/year) for the iPhone app.
2. **Google single sign-on** for people. No passwords for humans.
3. **No QR or barcode scanning.** Products are found by search, category, favorites or a typed SKU.
4. **Readable, documented code.** See [07-CODING-STANDARDS.md](07-CODING-STANDARDS.md).

---

## 2. Goals and non-goals

### Goals

- Cashiers can complete a sale in **under 20 seconds** for a typical 3-item basket.
- Sales **never stop** because the internet is down.
- Owners see **live sales, stock and staff performance** across all branches in one dashboard.
- Every money and stock change is **traceable**: who, when, which device, which branch.
- Runs on **$0/month** for a small to mid-size business (excluding the Apple fee).

### Non-goals (version 1)

- QR or barcode scanning.
- Integrated card payments. Card and e-wallet payments are taken on the bank's own terminal, and the cashier records the payment type and reference in the POS.
- Multi-tenant SaaS (many unrelated businesses).
- Full accounting (general ledger, payroll). Reports can be exported to CSV for an accountant.
- E-commerce storefront.
- Offline mode for the Admin Web.

---

## 3. Users and roles

| Role                    | Signs in with                      | Main jobs                                                                           |
| ----------------------- | ---------------------------------- | ----------------------------------------------------------------------------------- |
| **Owner** (super admin) | Google                             | Everything: business settings, branches, staff, all reports, audit log              |
| **Branch Manager**      | Google                             | Runs one or more branches: staff, devices, stock, shifts, refunds, branch reports   |
| **Inventory Clerk**     | Google                             | Products, stock counts, adjustments, transfers, purchase orders                     |
| **Cashier**             | **PIN** on a registered POS device | Sales, receipts, open and close own shift, request refunds (needs manager approval) |

### Why cashiers use a PIN instead of Google

Cashiers share terminals and often have no work Google account, so:

1. A Manager signs in **once** with Google on a new tablet and **registers** it to a branch.
2. The device gets its own secure machine login, so it no longer depends on the manager's account.
3. Cashiers unlock the POS with a **personal 4–6 digit PIN**. This works offline.
4. Every sale records the **cashier, device, branch and shift**.

Managers can also use their PIN on the POS to approve refunds, voids and large discounts.

---

## 4. Features and capabilities

Priority uses **MoSCoW**: **M** = Must (MVP), **S** = Should (release 2), **C** = Could (later).

### 4.1 Authentication and access

| #   | Capability                                                                  | Priority |
| --- | --------------------------------------------------------------------------- | -------- |
| A1  | Google single sign-on for Admin Web and for manager setup on POS            | M        |
| A2  | Invite-only access: only emails the Owner or a Manager invited can get in   | M        |
| A3  | Role-based permissions, scoped per branch                                   | M        |
| A4  | POS device registration and deactivation (lost or stolen tablet)            | M        |
| A5  | Cashier PIN unlock, auto-lock after inactivity, lockout after 5 wrong tries | M        |
| A6  | Manager PIN override for restricted actions                                 | M        |
| A7  | Session list and "sign out everywhere"                                      | C        |

### 4.2 POS checkout (mobile, offline-first)

| #   | Capability                                                                                     | Priority |
| --- | ---------------------------------------------------------------------------------------------- | -------- |
| P1  | Product lookup by **search, category tabs, favorites (quick keys) and typed SKU**. No scanner. | M        |
| P2  | Cart: add, remove, change quantity, line note                                                  | M        |
| P3  | Discounts: line or whole sale, % or fixed; above a threshold needs manager PIN                 | M        |
| P4  | Taxes: inclusive or exclusive, per product tax rate                                            | M        |
| P5  | Payments: cash with change, external card, e-wallet, other; **split payments**                 | M        |
| P6  | Park and resume a sale (hold cart)                                                             | S        |
| P7  | Attach a customer to a sale                                                                    | S        |
| P8  | Void a sale before payment, refund after (with manager approval)                               | M        |
| P9  | Sync status always visible: Online, Offline with _n_ queued, Syncing, Error                    | M        |
| P10 | Works on both tablet (landscape) and phone (portrait)                                          | M        |

### 4.3 Receipts

| #   | Capability                                                                  | Priority |
| --- | --------------------------------------------------------------------------- | -------- |
| R1  | Receipt number generated **offline without clashes**, e.g. `B01-T02-000123` | M        |
| R2  | Print to **Bluetooth thermal printer** (58/80 mm, ESC/POS)                  | M        |
| R3  | Share as **PDF** (via the phone's share sheet: WhatsApp, email, etc.)       | M        |
| R4  | Reprint and look up past receipts                                           | M        |
| R5  | Receipt template settings: logo, header, footer, tax ID, return policy      | M        |
| R6  | Email receipt automatically (free email-service tier)                       | C        |

### 4.4 Product catalog

| #   | Capability                                                                     | Priority |
| --- | ------------------------------------------------------------------------------ | -------- |
| C1  | Products: name, SKU, category, price, cost, tax rate, unit, image, active flag | M        |
| C2  | Categories (one level of sub-categories)                                       | M        |
| C3  | Price history (who changed what, when)                                         | M        |
| C4  | Bulk import and export (CSV)                                                   | S        |
| C5  | Branch-specific price overrides                                                | S        |
| C6  | Product variants (size, color)                                                 | C        |

### 4.5 Inventory tracking

| #   | Capability                                                                           | Priority |
| --- | ------------------------------------------------------------------------------------ | -------- |
| I1  | Stock per branch, updated automatically by sales and refunds                         | M        |
| I2  | **Stock movement ledger**: every change is a row; quantity is never just overwritten | M        |
| I3  | Manual adjustments with reason (damaged, lost, found, count correction)              | M        |
| I4  | Low-stock threshold per product per branch, plus alerts                              | M        |
| I5  | Stock counts (full or partial) with variance report                                  | S        |
| I6  | Transfers between branches (send, then receive)                                      | S        |
| I7  | Negative-stock flag (offline sales can oversell; we record it, never block a sale)   | M        |

### 4.6 Purchasing

| #   | Capability                                                 | Priority |
| --- | ---------------------------------------------------------- | -------- |
| U1  | Suppliers list                                             | S        |
| U2  | Purchase orders: draft, sent, partially received, received | S        |
| U3  | Receiving goods updates stock and cost                     | S        |

### 4.7 Shifts and cash management

| #   | Capability                                                            | Priority |
| --- | --------------------------------------------------------------------- | -------- |
| S1  | Open shift with starting cash (float)                                 | M        |
| S2  | Pay-in and pay-out (e.g. petty cash) with reason                      | S        |
| S3  | Close shift: count cash, system shows expected cash, records variance | M        |
| S4  | Shift report (X-report mid-shift, Z-report at close)                  | M        |

### 4.8 Customers (light CRM)

| #   | Capability                               | Priority |
| --- | ---------------------------------------- | -------- |
| K1  | Customer list: name, phone, email, notes | S        |
| K2  | Purchase history per customer            | S        |
| K3  | Simple loyalty points                    | C        |

### 4.9 Dashboard (Admin Web)

| #   | Capability                                                                                            | Priority |
| --- | ----------------------------------------------------------------------------------------------------- | -------- |
| D1  | Today's KPIs: revenue, transactions, average basket, items sold, compared with the same day last week | M        |
| D2  | Branch switcher: all branches or one branch                                                           | M        |
| D3  | Sales trend chart (7, 30, 90 days)                                                                    | M        |
| D4  | Top products, low-stock list, recent sales                                                            | M        |
| D5  | Device status: last sync time, queued sales per device                                                | M        |
| D6  | Open shifts and cash variances                                                                        | S        |

### 4.10 Analytics and reports

| #   | Report                                           | Priority |
| --- | ------------------------------------------------ | -------- |
| N1  | Sales by day, week or month and by branch        | M        |
| N2  | Sales by product and category, with gross margin | M        |
| N3  | Sales by cashier                                 | M        |
| N4  | Payment method breakdown                         | M        |
| N5  | Hourly heatmap (busiest hours by weekday)        | S        |
| N6  | Inventory valuation (stock × cost)               | S        |
| N7  | Refunds and voids report                         | M        |
| N8  | Tax summary                                      | M        |
| N9  | Export any report to CSV                         | M        |

### 4.11 Audit and tracking

| #   | Capability                                                                                                                | Priority |
| --- | ------------------------------------------------------------------------------------------------------------------------- | -------- |
| T1  | Audit log of sensitive actions: price changes, refunds, voids, discounts, role changes, device changes, stock adjustments | M        |
| T2  | Filter audit log by user, branch, action and date                                                                         | M        |
| T3  | Sync health tracking per device                                                                                           | M        |

### 4.12 Settings

| #   | Setting                                                            | Priority |
| --- | ------------------------------------------------------------------ | -------- |
| G1  | Business profile: name, logo, address, tax ID, currency, time zone | M        |
| G2  | Branches: name, code, address, phone                               | M        |
| G3  | Tax rates                                                          | M        |
| G4  | Payment methods (turn on or off, rename)                           | M        |
| G5  | Receipt template                                                   | M        |
| G6  | Staff and roles, invitations, PIN reset                            | M        |
| G7  | Devices                                                            | M        |
| G8  | Discount rules: maximum % without approval                         | M        |
| G9  | Auto-lock timeout, low-stock defaults                              | M        |
| G10 | Light and dark theme                                               | S        |

### 4.13 Notifications

| #   | Capability                                                                         | Priority |
| --- | ---------------------------------------------------------------------------------- | -------- |
| O1  | In-app alerts: low stock, cash variance over threshold, device not synced for 24 h | S        |
| O2  | Daily summary email to the Owner (free email-service tier)                         | C        |

---

## 5. Non-functional requirements

| Area               | Requirement                                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| **Offline**        | POS keeps working with no internet for at least **7 days** of normal trading.                                                  |
| **Sync**           | Queued sales upload within **30 s** of the connection returning. No sale is ever lost or duplicated.                           |
| **Performance**    | POS product search returns in **< 100 ms** (local database). Admin dashboard loads in **< 2 s**.                               |
| **Security**       | Row-level security on every table. Least-privilege roles. Secrets never in the repo.                                           |
| **Availability**   | Depends on free-tier hosting; there's no paid uptime promise. The POS keeps selling during an outage.                          |
| **Accessibility**  | WCAG 2.1 AA. POS touch targets at least 48 dp.                                                                                 |
| **Localization**   | Currency, time zone and number format from settings. UI text in English in v1, structured so other languages can be added.     |
| **Data retention** | Sales kept indefinitely within the 500 MB database limit. Size alert at 70%. Archive plan in [03-DATABASE.md](03-DATABASE.md). |
| **Backups**        | Nightly encrypted database dump (the Supabase free plan has no backups).                                                       |

---

## 6. Success metrics

| Metric                                     | Target                   |
| ------------------------------------------ | ------------------------ |
| Median checkout time (3 items)             | < 20 s                   |
| Sales lost during offline periods          | 0                        |
| Sync failures needing manual fix           | < 1 per device per month |
| Monthly running cost (excluding Apple fee) | $0                       |
| Stock accuracy at stock count              | > 98%                    |

---

## 7. Free-tier limits and how we stay under them

| Service               | Free limit (confirm on each provider's pricing page) | Our plan                                                                         |
| --------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------- |
| Supabase database     | 500 MB                                               | Store money as integers, keep rows small, monitor size, archive old sales to CSV |
| Supabase pause        | Pauses after 7 days with no activity                 | Daily POS use keeps it active; keep-alive job every 3 days as a safety net       |
| Supabase backups      | None                                                 | Nightly `pg_dump` in GitHub Actions, encrypted                                   |
| Supabase Auth         | 50,000 monthly active users                          | Far above our needs                                                              |
| Supabase Storage      | 1 GB                                                 | Product images compressed to WebP, max 200 KB                                    |
| PowerSync             | About 50 connected devices, ~2 GB synced per month   | Sync only what a branch needs (see [03-DATABASE.md](03-DATABASE.md))             |
| GitHub Actions        | Free for public repos; 2,000 min/month for private   | Cache dependencies; run mobile builds only on release tags                       |
| Web hosting (Netlify) | Free plan bandwidth and function limits              | The admin app is small, with few users                                           |
| Expo EAS Build        | Limited free builds per month                        | Build locally when the quota runs out                                            |

---

## 8. Risks and open questions

| #   | Risk or question                                                 | Mitigation or decision needed                                                              |
| --- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 1   | Free plans can change their limits                               | Keep the architecture portable (plain Postgres, open-source PowerSync can be self-hosted)  |
| 2   | Offline sales can oversell stock                                 | Allowed by design; flagged in reports                                                      |
| 3   | Offline price changes reach devices late                         | Server keeps the price the device charged and flags any mismatch, but never rejects a sale |
| 4   | Lost or stolen device holds local data                           | Deactivate device remotely; local database is wiped on next connect; PIN lock              |
| 5   | Which thermal printer model?                                     | **Open:** confirm the client's printer model so we can test early                          |
| 6   | Which currency and tax rules?                                    | **Open:** confirm country and tax regime                                                   |
| 7   | `claude-code-security-review` GitHub Action needs a paid API key | Use free scanners in CI; run `/security-review` in Claude Code before releases             |
