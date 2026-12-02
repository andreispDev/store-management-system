# 01 — Product Requirements Document (PRD)

> **Product:** Store Management System (SMS) with POS
> **Status:** Draft v0.2 — re-planned for a small store
> **Last updated:** 2026-12-02

---

## 1. Summary

A simple store management system for **one small store**: a sari-sari store or any mini store in the Philippines. **One person, the Owner**, runs it from **a phone, a desktop computer, or both**. There is no other hardware: no tablet terminal, no receipt printer, no scanner, no cash drawer.

| App           | Used on                                        | What it's for                                                              | Works offline?                                               |
| ------------- | ---------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------ |
| **Phone app** | Android phone or iPhone (React Native + Expo)  | Selling at the counter, utang, restocking, quick look at today's sales     | **Yes**: sells and tracks stock with no internet, then syncs |
| **Web app**   | Desktop or laptop browser (React + TypeScript) | Everything the phone does, plus easier product setup, reports and settings | Needs internet in v1 (offline is a later option)             |

Both apps share one **Supabase** backend (Postgres database, Google sign-in, file storage). **PowerSync** keeps a copy of the store's data on the phone and syncs it when the internet returns.

### Hard constraints

1. **Free tiers only.** The one paid exception is the Apple Developer account ($99/year) for the iPhone app.
2. **Google sign-in** for the Owner. No passwords.
3. **No QR or barcode scanning.** Products are found by search, category or favorites.
4. **No extra hardware.** A phone or a desktop is all the store has. Receipts are softcopy.
5. **Small and simple.** Every screen is sized for one person serving one customer at a time.
6. **Readable, documented code.** See [07-CODING-STANDARDS.md](07-CODING-STANDARDS.md).

---

## 2. Goals and non-goals

### Goals

- Ring up a typical 3-item sale on the phone in **under 15 seconds**.
- Selling **never stops** because the internet or mobile data is down.
- The Owner always knows: **today's sales and profit, what's running low, and who owes how much**.
- Handle how sari-sari stores really sell: **tingi** (by piece from a pack) and **utang** (on credit).
- Runs on **$0/month** (excluding the Apple fee).

### Non-goals (version 1)

- Staff accounts, roles, cashiers or helpers. The Owner is the only user.
- More than one store or branch.
- QR or barcode scanning, receipt printers, cash drawers or any other device.
- BIR-accredited official receipts or e-invoicing (see risk 4).
- Integrated card or e-wallet payments. GCash or Maya payments are taken on the customer's phone, and the Owner records the reference number.
- Suppliers and purchase orders. Restocking is a simple "stock in" entry.
- Full accounting, payroll, e-commerce.

---

## 3. User

| User      | Signs in with | Main jobs                                                                 |
| --------- | ------------- | ------------------------------------------------------------------------- |
| **Owner** | Google        | Everything: selling, products and prices, stock, utang, reports, settings |

Only the Owner's Google account can sign in. The Owner's email is set once when the store is set up (not "whoever signs in first", which anyone could race); any other account sees "You don't have access".

---

## 4. Features and capabilities

Priority uses **MoSCoW**: **M** = Must (MVP), **S** = Should (release 2), **C** = Could (later).

### 4.1 Sign-in

| #   | Capability                                                                            | Priority |
| --- | ------------------------------------------------------------------------------------- | -------- |
| A1  | Google sign-in on the phone app and the web app                                       | M        |
| A2  | Owner only: one Google email set at setup; everyone else is turned away               | M        |
| A3  | Phone stays signed in offline; optional app lock with the phone's own PIN/fingerprint | S        |
| A4  | Sign out (and clear the phone's local data)                                           | M        |

### 4.2 Selling (POS)

| #   | Capability                                                                                           | Priority |
| --- | ---------------------------------------------------------------------------------------------------- | -------- |
| P1  | Find products by **search, category and favorites**. No scanner.                                     | M        |
| P2  | Cart: add, remove, change quantity; sell a **pack or a piece** (tingi)                               | M        |
| P3  | Discount on an item or the whole sale, % or fixed amount                                             | M        |
| P4  | **Senior Citizen / PWD discount**: rate and VAT exemption from settings, ID number and name recorded | M        |
| P5  | Payments: **cash with change**, **GCash / Maya** (reference number), **utang**, or a mix             | M        |
| P6  | Prices are **tax-included**; the receipt shows the tax part when the tax rate is above 0%            | M        |
| P7  | Void a sale rung up by mistake, or refund part or all of it; stock and utang are put back            | M        |
| P8  | Sync status always visible on the phone: Online, Offline with _n_ waiting, Syncing, Error            | M        |
| P9  | Sell from the web app on a desktop (needs internet in v1)                                            | M        |
| P10 | Park and resume a sale (customer runs to get one more item)                                          | S        |
| P11 | Web app keeps selling offline too (PowerSync web)                                                    | C        |

### 4.3 Utang (credit list)

| #   | Capability                                                                                | Priority |
| --- | ----------------------------------------------------------------------------------------- | -------- |
| U1  | Customers who can take utang: name, nickname, phone (optional), note                      | M        |
| U2  | Put all or part of a sale on utang; the customer's balance goes up                        | M        |
| U3  | Record payments (full or partial); the balance goes down                                  | M        |
| U4  | Per-customer history: what they took, what they paid, current balance                     | M        |
| U5  | Utang list sorted by balance or by oldest unpaid, with days since last payment            | M        |
| U6  | Optional credit limit per customer, with a warning (not a block) when a sale goes over it | S        |
| U7  | Share a customer's statement as an image or PDF (e.g. via Messenger)                      | S        |

### 4.4 Products

| #   | Capability                                                                                               | Priority |
| --- | -------------------------------------------------------------------------------------------------------- | -------- |
| C1  | Products: name, category, selling price, cost, unit, photo (optional), favorite, active                  | M        |
| C2  | **Tingi**: a product can have a pack and a piece price, e.g. 1 pack = 20 sticks; stock is kept in pieces | M        |
| C3  | Categories (one level), e.g. Drinks, Snacks, Canned goods, Household                                     | M        |
| C4  | Price history (old price, new price, when)                                                               | S        |
| C5  | Import and export products (CSV) from the web app                                                        | S        |

### 4.5 Stock

| #   | Capability                                                                                     | Priority |
| --- | ---------------------------------------------------------------------------------------------- | -------- |
| I1  | Stock goes down with each sale and back up with each refund                                    | M        |
| I2  | **Stock movement history**: every change is a row (sale, stock in, correction, refund)         | M        |
| I3  | **Stock in** (restock): quantity, optional new cost, optional note such as where it was bought | M        |
| I4  | Corrections with a reason: expired, damaged, lost, own use, count correction                   | M        |
| I5  | **Low-stock list**: reorder level per product; shows what to buy on the next grocery run       | M        |
| I6  | Share the low-stock list as a shopping list                                                    | S        |
| I7  | Stock can go negative after offline selling; it's flagged, never blocks a sale                 | M        |

### 4.6 Receipts (softcopy only)

| #   | Capability                                                                                   | Priority |
| --- | -------------------------------------------------------------------------------------------- | -------- |
| R1  | Receipt number made offline without clashes, e.g. `P1-000123` (phone 1) or `W1-000045` (web) | M        |
| R2  | Receipt shown on screen after each sale                                                      | M        |
| R3  | **Share** the receipt as an image or PDF (Messenger, Viber, email, or save to the phone)     | M        |
| R4  | Look up and re-share past receipts from sales history                                        | M        |
| R5  | Receipt details from settings: store name, address, contact, footer note                     | M        |

### 4.7 End of day

| #   | Capability                                                                              | Priority |
| --- | --------------------------------------------------------------------------------------- | -------- |
| E1  | Day summary: sales, profit, cash expected, GCash/Maya total, new utang, utang collected | M        |
| E2  | Optional cash count: type the cash on hand, see the difference from what's expected     | S        |
| E3  | Record cash taken out or added (e.g. "bought ice", "change fund"), with a note          | S        |

### 4.8 Dashboard

| #   | Capability                                                                  | Priority |
| --- | --------------------------------------------------------------------------- | -------- |
| D1  | Today: sales, profit, number of sales, compared with the same day last week | M        |
| D2  | Low-stock count and list                                                    | M        |
| D3  | Total utang owed, and customers with the oldest unpaid utang                | M        |
| D4  | Sales trend (7 and 30 days) and best-selling products                       | M        |
| D5  | Last sync time of the phone                                                 | M        |

### 4.9 Reports

| #   | Report                                               | Priority |
| --- | ---------------------------------------------------- | -------- |
| N1  | Sales and profit by day, week or month               | M        |
| N2  | Sales and profit by product and category             | M        |
| N3  | Payment methods (cash, GCash/Maya, utang)            | M        |
| N4  | Utang: who owes, how much, how long                  | M        |
| N5  | Senior/PWD discounts given (for the store's records) | M        |
| N6  | Refunds and voids                                    | M        |
| N7  | Stock value (stock × cost) and stock corrections     | S        |
| N8  | Busiest hours                                        | C        |
| N9  | Export any report to CSV                             | S        |

### 4.10 History

| #   | Capability                                                                                  | Priority |
| --- | ------------------------------------------------------------------------------------------- | -------- |
| T1  | History of sensitive changes: price changes, voids, refunds, stock corrections, utang edits | M        |
| T2  | Filter by type and date                                                                     | S        |

### 4.11 Settings

| #   | Setting                                                                                        | Priority |
| --- | ---------------------------------------------------------------------------------------------- | -------- |
| G1  | Store profile: name, address, contact number, logo (optional)                                  | M        |
| G2  | Currency: **Philippine peso (₱)**, shown as `₱1,234.50`                                        | M        |
| G3  | **Tax rate, editable** (starts at 0% for non-VAT stores; e.g. 12% if VAT-registered), with TIN | M        |
| G4  | **Senior/PWD discount**: rate and whether VAT is removed (both editable)                       | M        |
| G5  | Payment methods: turn GCash, Maya and utang on or off                                          | M        |
| G6  | Receipt footer note                                                                            | M        |
| G7  | Default reorder level                                                                          | M        |
| G8  | Light and dark theme                                                                           | S        |

---

## 5. Non-functional requirements

| Area              | Requirement                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Offline**       | The phone app keeps selling with no internet for at least **7 days**.                                                     |
| **Sync**          | Waiting sales upload within **30 s** of the connection returning. No sale is ever lost or counted twice.                  |
| **Performance**   | Product search on the phone returns in **< 100 ms**. Web dashboard loads in **< 2 s**. Works on a low-cost Android phone. |
| **Data use**      | Sync sends only changes, so mobile data use stays small.                                                                  |
| **Security**      | Row-level security on every table; only the Owner's account can read or write store data. Secrets never in the repo.      |
| **Availability**  | Depends on free-tier hosting; no paid uptime promise. The phone keeps selling during an outage.                           |
| **Accessibility** | WCAG 2.1 AA. Touch targets at least 48 dp. Large, readable prices.                                                        |
| **Language**      | English in v1; text kept in one place so Filipino/Taglish can be added.                                                   |
| **Time zone**     | Asia/Manila for days, reports and receipts.                                                                               |
| **Backups**       | Nightly encrypted database dump (the Supabase free plan has no backups).                                                  |

---

## 6. Success metrics

| Metric                                             | Target |
| -------------------------------------------------- | ------ |
| Median time to ring up 3 items on the phone        | < 15 s |
| Sales lost during offline periods                  | 0      |
| Monthly running cost (excluding Apple fee)         | ₱0     |
| Utang balances that match the customer's own count | 100%   |

---

## 7. Free-tier limits and how we stay under them

| Service               | Free limit (confirm on each provider's pricing page) | Our plan                                                                   |
| --------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| Supabase database     | 500 MB                                               | One small store's data stays far below this; money stored as integers      |
| Supabase pause        | Pauses after 7 days with no activity                 | Daily selling keeps it active; keep-alive job every 3 days as a safety net |
| Supabase backups      | None                                                 | Nightly `pg_dump` in GitHub Actions, encrypted                             |
| Supabase Storage      | 1 GB                                                 | Optional product photos compressed to WebP, max 100 KB                     |
| PowerSync             | Free plan connection and sync limits                 | One or two devices for one store                                           |
| GitHub Actions        | Free for public repos                                | Cache dependencies; mobile builds only on release tags                     |
| Web hosting (Netlify) | Free plan bandwidth and function limits              | One user                                                                   |
| Expo EAS Build        | Limited free builds per month                        | Build locally when the quota runs out                                      |

---

## 8. Risks and open questions

| #   | Risk or question                                                 | Mitigation or decision needed                                                                                         |
| --- | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| 1   | Free plans can change their limits                               | Keep the architecture portable (plain Postgres; PowerSync can be self-hosted)                                         |
| 2   | Offline sales can oversell stock                                 | Allowed by design; flagged on the low-stock list                                                                      |
| 3   | Lost or stolen phone holds store data                            | Sign out from the web app removes the phone's access; optional app lock (A3)                                          |
| 4   | Softcopy receipts are **not BIR official receipts or invoices**  | **Open:** client confirms how they handle BIR requirements (e.g. manual booklet). The app's receipt is a sales record |
| 5   | Senior/PWD discount rules differ by type of goods                | Rate and VAT exemption are settings. **Open:** client confirms the rate that applies to their goods                   |
| 6   | Is the store VAT-registered?                                     | Tax rate is a setting (0% by default). **Open:** client sets it                                                       |
| 7   | `claude-code-security-review` GitHub Action needs a paid API key | Use free scanners in CI; run `/security-review` in Claude Code before releases                                        |
