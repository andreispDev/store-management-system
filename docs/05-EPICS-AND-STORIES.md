# 05 — Epics, Issues and User Stories

> Re-planned on 2026-12-02 for **one small store run by its Owner** on a phone and/or a desktop. Each epic is a GitHub issue labelled `epic` with its issues as sub-issues. Numbers like `#46` are the GitHub issues; "edited" means the issue was rewritten for the small store.

---

## 1. GitHub setup

### Labels

| Group          | Labels                                                                                   |
| -------------- | ---------------------------------------------------------------------------------------- |
| Type           | `epic`, `story`, `task`, `bug`, `chore`, `docs`                                          |
| Area           | `area:web`, `area:mobile`, `area:db`, `area:sync`, `area:auth`, `area:ci`, `area:shared` |
| Priority       | `P0-must`, `P1-should`, `P2-could`                                                       |
| Size           | `size:S` (≤ ½ day), `size:M` (1–2 days), `size:L` (3–5 days)                             |
| Status helpers | `blocked`, `needs-design`, `good-first-issue`                                            |

### Milestones

| Milestone                     | Goal                                                                                                                    | Estimate (1 full-stack dev) |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| **M0 — Foundation**           | Repo, CI, database base, Owner sign-in working end to end                                                               | 2 weeks                     |
| **M1 — MVP**                  | Sell offline on the phone with tingi, utang and Senior/PWD; softcopy receipts; products, stock in, low stock; dashboard | 5 weeks                     |
| **M2 — Reports & end of day** | Refunds and voids, reports, end-of-day summary, selling from the web app, history                                       | 3 weeks                     |
| **M3 — Polish & launch**      | CSV import/export, hardening, app store builds, pilot in the client's store                                             | 2 weeks                     |

Estimates are rough and will be re-checked after M0.

### Issue template (story)

```markdown
## User story

As the Owner, I want <capability> so that <benefit>.

## Acceptance criteria

- [ ] Given … when … then …

## Notes

Design / data / links

## Definition of done

- [ ] Code follows docs/07-CODING-STANDARDS.md (typed, documented, readable)
- [ ] Tests added (unit / RLS / e2e as relevant)
- [ ] Docs updated
- [ ] Works offline (phone stories)
- [ ] Reviewed and merged via PR with green CI
```

---

## 2. Epic overview

| ID  | Epic                                           | Milestone | Priority |
| --- | ---------------------------------------------- | --------- | -------- |
| E1  | Foundation & developer experience (#1)         | M0        | P0       |
| E2  | Owner sign-in (#2)                             | M0–M1     | P0       |
| E3  | Store settings (#3)                            | M1        | P0       |
| E4  | Products and tingi (#4)                        | M1        | P0       |
| E5  | Stock and low-stock list (#5)                  | M1        | P0       |
| E6  | Selling (POS) (#6)                             | M1        | P0       |
| E7  | Offline sync (#7)                              | M1        | P0       |
| E8  | Softcopy receipts (#8)                         | M1        | P0       |
| E9  | End of day and cash (#9)                       | M2        | P1       |
| E10 | Refunds & voids (#10)                          | M2        | P0       |
| E11 | Dashboard (#11)                                | M1        | P0       |
| E12 | Reports (#12)                                  | M2        | P0       |
| E14 | Utang (credit list) (#14)                      | M1        | P0       |
| E15 | History log (#15)                              | M1–M2     | P0       |
| E16 | Operations: backups, monitoring, release (#16) | M0–M3     | P0       |

E13 (Purchasing & suppliers) is dropped: restocking is "stock in" in E5.

---

## 3. Epics and issues

### E1 — Foundation & developer experience (#1)

_Goal: a clean, documented monorepo where every PR is checked automatically._

- [x] E1-1 Set up pnpm + Turborepo monorepo with `apps/web`, `apps/mobile`, `packages/*` (#17)
- [x] E1-2 Shared TypeScript strict config, ESLint flat config, Prettier (#18)
- [x] E1-3 Husky + lint-staged + commitlint (Conventional Commits) (#19)
- [ ] E1-4 `packages/design-tokens` wired into Tailwind (web) and NativeWind (mobile) `size:M` (#20)
- [ ] E1-5 `packages/icons` Solar icon wrapper for web and mobile `size:S` (#21)
- [x] E1-6 `packages/shared`: money, tax, discount, change maths with 100% unit test coverage (#22)
- [x] E1-7 Supabase CLI local setup, first migration, `seed.sql` (#23)
- [x] E1-8 CI pipeline: lint, typecheck, test, build (#24)
- [ ] E1-9 Root README: setup in under 10 minutes `size:S` (#25)
- [x] E1-10 Install `modern-web-guidance` and `unslop`; apply them when building UI (#26)

### E2 — Owner sign-in (#2)

_Goal: only the store's Owner can get in, on the phone and the web._

- [x] E2-1 Google OAuth configured in Supabase (local, staging) (#27). Production is in E16-4.
- [ ] E2-2 Web: "Continue with Google", session handling, sign out `size:M` (#28)
- [x] E2-3 to E2-6 Access tables, invite linking, "No access" screen, route guards (#29–#32). Built for staff and branches; E2-13 simplifies them.
- [ ] E2-8 Phone: Google sign-in, session in secure storage, device code (`P1`) on first sign-in `size:L` (#34, edited)
- [ ] E2-10 Phone: optional app lock with the phone's own PIN or fingerprint `size:M` `P1-should` (#36, edited)
- [ ] E2-12 Web: sign a phone out (lost phone); the phone wipes local data on next connect `size:M` (#38, edited)
- [ ] E2-13 Simplify access to Owner only: `store_owner` and `store_settings` replace branches, staff and roles; `app.is_store_owner()`; web menu without roles; pgTAP tests; apply to staging `size:L` (#145)

### E3 — Store settings (#3)

- [ ] E3-1 Store profile: name, address, contact number, TIN, logo `size:M` (#39, edited)
- [ ] E3-3 Editable tax rate (0% by default), tax-included prices, tax shown on receipts when above 0% `size:S` (#41, edited)
- [ ] E3-4 Payment options: turn GCash, Maya and utang on or off `size:S` (#42, edited)
- [ ] E3-5 Senior/PWD discount settings: rate and VAT exemption `size:S` (#43, edited)
- [ ] E3-6 Receipt footer with live receipt preview `size:M` (#44, edited)
- [ ] E3-7 Light / dark theme `size:S` `P1-should` (#45)

### E4 — Products and tingi (#4)

- [ ] E4-1 Categories: add, edit, sort `size:M` (#46)
- [ ] E4-2 Products list: search, filter by category, low stock `size:M` (#47)
- [ ] E4-3 Product form (phone and web) with optional photo (WebP, ≤ 100 KB) `size:L` (#48)
- [ ] E4-4 Price history trigger + view `size:M` `P1-should` (#49)
- [ ] E4-6 CSV import (with preview and row errors) and export `size:L` `P1-should` (#51)
- [ ] E4-7 **Tingi:** pack name, pack size and pack price; stock kept in base units; conversion in `packages/shared` with tests `size:M` (#146)

### E5 — Stock and low-stock list (#5)

- [ ] E5-1 `stock_movements` ledger + `apply_stock_movement` trigger + tests `size:M` (#52)
- [ ] E5-2 Stock levels page (in packs and pieces) `size:M` (#53, edited)
- [ ] E5-3 Correct stock with a reason: expired, damaged, lost, own use, count correction `size:M` (#54, edited)
- [ ] E5-4 Stock movement history with filters `size:M` (#55)
- [ ] E5-5 **Low-stock list:** reorder level per product and a store default; "Bibilhin" list on phone and web; share as a shopping list `size:M` (#56, edited)
- [ ] E5-8 **Stock in** (restock): quantity in packs or pieces, optional new cost, optional note `size:M` (#147)

### E6 — Selling (POS) (#6)

- [ ] E6-1 Sell screen: phone portrait with cart bar and bottom tabs; web layout with cart on the right `size:L` (#59, edited)
- [ ] E6-2 Local product search, categories, favorites, recently sold `size:M` (#60, edited)
- [ ] E6-3 Cart: add, change quantity, remove; piece or pack per line `size:M` (#61, edited)
- [ ] E6-4 Discounts on an item or the whole sale, % or fixed (no approval step) `size:M` (#62, edited)
- [ ] E6-5 Payment screen: cash with quick amounts and sukli, GCash/Maya reference, utang, or a mix `size:L` (#63, edited)
- [ ] E6-6 Sale complete screen: big sukli, receipt preview, share, new sale `size:S` (#64)
- [ ] E6-7 Offline-safe receipt numbers per device (`P1-000123`) `size:S` (#65, edited)
- [ ] E6-8 Park and resume a sale `size:M` `P1-should` (#66)
- [ ] E6-9 Sales history (90 days) + sale detail `size:M` (#67)
- [ ] E6-10 **Senior/PWD discount:** maths in `packages/shared` (VAT removed, then discount) with tests; checkout sheet with ID number and name `size:M` (#148)
- [ ] E6-11 Sell from the web app (online), same flow as the phone `size:M` (#149)

### E7 — Offline sync (#7)

- [ ] E7-1 PowerSync instance + sync rules (staging/prod) `size:M` (#68)
- [ ] E7-2 Phone PowerSync schema and Supabase connector `size:L` (#69)
- [ ] E7-3 `record_sale` RPC: idempotent, validates, flags mismatches, writes utang charges + pgTAP tests `size:L` (#70)
- [ ] E7-4 Upload queue: one sale per RPC call, retry with backoff `size:M` (#71)
- [ ] E7-5 Sync status pill + sync details screen `size:M` (#72)
- [ ] E7-6 Phone heartbeat: `last_synced_at`, `pending_upload_count` `size:S` (#73)
- [ ] E7-7 Offline test plan: airplane mode for 7 days of simulated sales `size:M` (#74)

### E8 — Softcopy receipts (#8)

- [ ] E8-1 Receipt data model in `packages/shared` (tax and Senior/PWD lines only when they apply) `size:S` (#75)
- [ ] E8-3 Phone: receipt as image or PDF, shared via the share sheet (Messenger, Viber, email) or saved `size:M` (#77, edited)
- [ ] E8-4 Re-share a past receipt from sales history `size:S` (#78, edited)
- [ ] E8-5 Web: receipt view and PDF download (sale detail + settings preview) `size:S` (#79, edited)

### E9 — End of day and cash (#9) `P1-should`

- [ ] E9-2 Cash in / cash out with a note ("bought ice", "change fund") `size:S` (#81, edited)
- [ ] E9-3 Optional end-of-day cash count: expected vs counted, difference `size:M` (#82, edited)
- [ ] E9-4 Day summary screen: sales, profit, cash, GCash/Maya, utang added and collected `size:M` (#83, edited)

### E10 — Refunds & voids (#10)

- [ ] E10-1 Void a sale rung up by mistake: `void_sale` RPC puts stock and utang back `size:S` (#85, edited)
- [ ] E10-2 Refund flow: pick items and quantities, reason, put back in stock; utang sales reduce the balance `size:L` (#86, edited)
- [ ] E10-3 `record_refund` RPC with quantity checks + tests `size:M` (#87)
- [ ] E10-4 Web: refund details on the sale page `size:S` (#88)

### E11 — Dashboard (#11)

- [ ] E11-1 Today: sales, profit, number of sales, vs the same day last week `size:M` (#89, edited)
- [ ] E11-2 Sales and profit trend (7/30 days) `size:M` (#90, edited)
- [ ] E11-3 Best sellers and low-stock widgets `size:S` (#91)
- [ ] E11-4 Phone sync status widget `size:S` (#92, edited)
- [ ] E11-5 Utang widget: total owed, oldest unpaid `size:S` (#93, edited)

### E12 — Reports (#12)

- [ ] E12-1 Report page shell: date presets, CSV export `size:M` (#94, edited)
- [ ] E12-2 Sales and profit by period `size:S` (#95)
- [ ] E12-3 Sales by product and category with profit `size:M` (#96)
- [ ] E12-5 Payment methods (cash, GCash, Maya, utang) `size:S` (#98)
- [ ] E12-6 Refunds & voids `size:S` (#99)
- [ ] E12-7 Senior/PWD discounts given, plus tax collected `size:S` (#100, edited)
- [ ] E12-8 Busiest hours `size:M` `P2-could` (#101)
- [ ] E12-9 Stock value `size:S` `P1-should` (#102)

### E14 — Utang (credit list) (#14)

- [ ] E14-1 Utang customers: `utang_customers` + `utang_entries` ledger + `utang_balances` view, RLS, pgTAP; add and edit customers on phone and web `size:L` (#106, edited)
- [ ] E14-2 Put all or part of a sale on utang at checkout `size:M` (#107, edited)
- [ ] E14-3 Customer page: balance and history of what they took and paid `size:M` (#108, edited)
- [ ] E14-5 Record a payment (full or partial; cash, GCash or Maya) `size:M` (#150)
- [ ] E14-6 Utang list and report: by balance or oldest unpaid, days since last payment `size:M` (#151)
- [ ] E14-7 Optional credit limit with a warning (never a block) `size:S` `P1-should` (#152)
- [ ] E14-8 Share a customer's statement as an image or PDF `size:S` `P1-should` (#153)

### E15 — History log (#15)

- [ ] E15-1 `history_log` table (insert-only) + triggers: prices, voids, refunds, stock corrections, utang adjustments, settings `size:M` (#110, edited)
- [ ] E15-2 History page with filters `size:M` (#111)
- [ ] E15-4 pg_cron jobs: refresh summaries, check database size `size:S` (#113, edited)

### E16 — Operations: backups, monitoring, release (#16)

- [ ] E16-1 Nightly encrypted backup workflow + documented restore drill `size:M` (#114)
- [ ] E16-2 Keep-alive workflow `size:S` (#115)
- [ ] E16-3 Sentry for web and mobile `size:S` (#116)
- [ ] E16-4 Staging and production Supabase projects + migration workflow `size:M` (#117). Staging exists.
- [ ] E16-5 Netlify deploys (preview per PR, production on `main`) `size:S` (#118)
- [ ] E16-6 Phone release: Android APK + iOS TestFlight via EAS `size:M` (#119)
- [ ] E16-7 Security pass: `/security-review` + fix findings before launch `size:M` (#120)
- [ ] E16-8 Pilot in the client's store, collect feedback `size:M` (#121, edited)

### Dropped for a small store (closed as "not planned")

| Issue                                               | Why                                                                             |
| --------------------------------------------------- | ------------------------------------------------------------------------------- |
| E2-7 (#33), E2-9 (#35), E2-11 (#37)                 | No device logins, cashier PINs or manager overrides: the Owner is the only user |
| E3-2 (#40)                                          | One store, no branches                                                          |
| E4-5 (#50)                                          | No branch prices                                                                |
| E5-6 (#57), E5-7 (#58)                              | Stock counts are covered by corrections; no branches to transfer between        |
| E8-2 (#76)                                          | No receipt printer                                                              |
| E9-1 (#80), E9-5 (#84)                              | No shifts; the end-of-day count replaces them                                   |
| E12-4 (#97)                                         | No cashiers                                                                     |
| E13 (#13), #103–#105                                | No suppliers or purchase orders; restocking is "stock in"                       |
| E14-4 (#109)                                        | No loyalty points                                                               |
| E15-3 (#112)                                        | No alert bell; low stock and utang show on the dashboard                        |
| US-02, US-03, US-20, US-25 (#123, #124, #136, #141) | Staff, PINs and shifts no longer exist                                          |

---

## 4. Owner stories: setting up and managing (web or phone)

### US-01 Sign in with Google (#122)

**As the** Owner, **I want** to sign in with my Google account **so that** I don't manage another password.

- [ ] Given my Google email is the store's Owner email, when I tap "Continue with Google" and approve, then I land on Home.
- [ ] Given any other Google account signs in, then it sees "You don't have access" and no data loads.

### US-04 Set up my phone (#125)

**As the** Owner, **I want** to install the app and sign in once **so that** I can sell from my phone.

- [ ] Given a fresh install, when I sign in with Google, then the phone gets a code (e.g. `P1`), downloads the store's data and opens the Sell screen.
- [ ] I stay signed in when the phone is offline or restarted.

### US-05 Sign out a lost phone (#126)

**As the** Owner, **I want** to sign out a lost phone from the web app **so that** nobody can use it to see or change my store.

- [ ] A confirm dialog names the phone and explains the effect.
- [ ] After that, the phone can't upload or download; if it reconnects, it wipes its data and shows the welcome screen.
- [ ] Sales still waiting on that phone are listed if known.

### US-06 Manage products (#127)

**As the** Owner, **I want** to add and edit products, including tingi **so that** the Sell screen shows the right items and prices.

- [ ] Required: name, category, price per piece. Optional: cost, pack name, pack size and pack price, reorder level, photo, favorite.
- [ ] Changing a price writes price history and a history entry.
- [ ] Changes reach the phone within 1 minute when it's online.
- [ ] Deactivated products disappear from the Sell screen but remain in old sales and reports.

### US-07 Correct stock (#128)

**As the** Owner, **I want** to record expired, damaged or lost stock **so that** the stock count stays true.

- [ ] I pick a product, the quantity (+/−) in packs or pieces, and a reason; a note is optional except for count corrections.
- [ ] The stock level updates immediately and the change appears in the stock history.

### US-08 See today's business at a glance (#129)

**As the** Owner, **I want** to see today's sales, profit, low stock and utang **so that** I know how the store is doing.

- [ ] Home shows sales, profit and number of sales, with % change vs the same weekday last week.
- [ ] Sales uploaded late from the phone are included once synced; the sync widget shows any still waiting.

### US-09 Run and export reports (#130)

**As the** Owner, **I want** sales, profit, payment, utang and Senior/PWD reports for any date range **so that** I can decide what to restock and keep records for my accountant.

- [ ] Date presets: Today, Yesterday, This week, Last week, This month, Last month, Custom.
- [ ] Every report exports to CSV with the same columns shown on screen.

### US-10 Review sales that need attention (#131)

**As the** Owner, **I want** to see sales the server flagged **so that** I can catch pricing mistakes.

- [ ] The sales list has a "Needs review" filter with the reason.
- [ ] I can mark a flagged sale as reviewed with a comment (written to history).

### US-11 Count cash at the end of the day (#132)

**As the** Owner, **I want** to compare my cash on hand with what the app expects **so that** I notice when something is off.

- [ ] The day summary shows expected cash (cash sales + utang paid in cash + cash in − cash out − refunds in cash).
- [ ] I can type the counted cash; the difference is shown and saved for that day.

### US-12 Check the phone's sync (#133)

**As the** Owner, **I want** to see when the phone last synced and how many sales are waiting **so that** I know nothing is lost.

- [ ] Home and Settings → Devices show last sync time, waiting count and app version.

### US-13 Set up the store, tax and receipts (#134)

**As the** Owner, **I want** to set the store details, tax rate and Senior/PWD discount **so that** prices and receipts are right.

- [ ] The tax rate is editable and starts at 0%; changing it applies to new sales only and is written to history.
- [ ] Store name, address, contact, TIN and footer appear in the live receipt preview as I type.
- [ ] Saved settings reach the phone on next sync.

### US-14 Read the history (#135)

**As the** Owner, **I want** an unchangeable history of sensitive changes **so that** I can find out what happened.

- [ ] Filter by type and date; each entry shows before and after values.
- [ ] Nobody can edit or delete entries.

### US-26 Stock in after a grocery run (#159)

**As the** Owner, **I want** to add the stock I just bought **so that** my stock count is right.

- [ ] I pick a product and enter packs or pieces; stock is converted to pieces.
- [ ] I can update the cost; profit uses the new cost from then on.

### US-27 Know what to buy (#160)

**As the** Owner, **I want** a list of items running low **so that** I know what to buy on my next grocery run.

- [ ] The list shows items at or below their reorder level, in packs and pieces.
- [ ] I can share it as a text list (e.g. to Messenger).

---

## 5. Owner stories: at the counter (phone)

### US-21 Sell without internet (#137)

**As the** Owner, **I want** to complete sales when there's no signal **so that** customers aren't kept waiting.

- [ ] The full sale flow works in airplane mode.
- [ ] The header shows "Offline · n waiting".
- [ ] When the connection returns, waiting sales upload automatically.

### US-22 Find products without a scanner (#138)

**As the** Owner, **I want** to find products by typing part of the name, or tapping a category or favorite **so that** checkout is fast.

- [ ] Results update with every keystroke in under 100 ms.
- [ ] Favorites are the default view; recently sold items come first in search.

### US-23 Take cash and give the right sukli (#139)

**As the** Owner, **I want** quick-amount buttons and automatic change **so that** I don't make mistakes.

- [ ] Change is shown in large text.
- [ ] The sale can't complete until payments cover the total.

### US-24 Share a receipt (#140)

**As the** Owner, **I want** to share a receipt to the customer's phone **so that** they have proof of purchase without a printer.

- [ ] After a sale I can share the receipt as an image or PDF, or skip.
- [ ] I can re-share any receipt from sales history.

### US-15 Sell by the piece (tingi) (#154)

**As the** Owner, **I want** to sell one stick or sachet from a pack **so that** stock stays right whether I sell packs or pieces.

- [ ] A product with a pack shows "piece" and "pack" on its tile.
- [ ] Selling 1 pack of 20 lowers stock by 20 pieces; selling 3 pieces lowers it by 3.

### US-16 Put a sale on utang (#155)

**As the** Owner, **I want** to let a regular customer pay later **so that** I can keep track of who owes what.

- [ ] At payment I choose Utang and pick or add the customer; part of the sale can be cash and the rest utang.
- [ ] The customer's balance goes up by the utang amount, even offline.
- [ ] If a credit limit is set and exceeded, I see a warning with the balance and can still continue.

### US-17 Record an utang payment (#156)

**As the** Owner, **I want** to record when a customer pays some or all of their utang **so that** their balance is right.

- [ ] I can enter any amount up to the balance, by cash, GCash or Maya.
- [ ] The balance and history update at once; the payment counts in the day summary.

### US-18 See who owes me (#157)

**As the** Owner, **I want** a list of everyone with utang **so that** I know whom to remind.

- [ ] Sorted by balance or by oldest unpaid, with days since the last payment.
- [ ] The total owed is shown at the top.

### US-19 Give a Senior Citizen or PWD discount (#158)

**As the** Owner, **I want** to apply the Senior/PWD discount correctly **so that** I follow the law and keep a record.

- [ ] I choose Senior or PWD and enter the ID number and name (required).
- [ ] The app removes VAT (if the setting says so) and applies the discount rate from settings, using the shared maths.
- [ ] The receipt shows the discount and VAT removed; the sale appears in the Senior/PWD report.
