# 04 — UI and UX Plan

> Two apps, one design language, one user. The **phone app** is for **selling fast at the counter** with one hand; the **web app** is for **setting up and reading** on a bigger screen, and can sell too.

---

## 1. UX principles

1. **Selling is never blocked.** No spinner stops a sale. Offline, sync errors and slow mobile data all happen in the background.
2. **One hand, one phone.** The phone app is portrait-first; the main buttons sit in thumb reach at the bottom. Touch targets are at least 48 dp (primary buttons 56 dp).
3. **How a sari-sari store sells.** Tingi (pack or piece) and utang are one tap away, not buried in menus.
4. **Show the state of the system.** The sync status is always visible on the phone.
5. **Numbers first.** Prices, totals and change use large tabular figures in pesos (`₱1,234.50`).
6. **No scanner, so finding items must be great.** Instant local search, favorites, categories and recently sold items.
7. **Simple words.** "Sell", "Stock in", "Utang", "Paid" mean the same thing on phone and web (glossary in section 9). Text lives in one place so Filipino/Taglish can be added.
8. **Accessible by default.** WCAG 2.1 AA contrast, full keyboard support on web, screen-reader labels on every icon button, readable on a cheap phone in bright daylight.

---

## 2. Design tokens (`packages/design-tokens`)

Shared by Tailwind (web) and NativeWind (mobile).

### Colors

| Token        | Light     | Dark      | Used for                      |
| ------------ | --------- | --------- | ----------------------------- |
| `bg`         | `#F7F8FA` | `#0F1115` | Page background               |
| `surface`    | `#FFFFFF` | `#181B21` | Cards, panels                 |
| `border`     | `#E3E6EB` | `#2A2F38` | Dividers, inputs              |
| `text`       | `#14171C` | `#F2F4F7` | Body text                     |
| `text-muted` | `#5B6372` | `#A0A8B5` | Labels, hints                 |
| `primary`    | `#2563EB` | `#5B8DEF` | Main actions, links           |
| `success`    | `#15803D` | `#3FB66B` | Paid, synced, in stock        |
| `warning`    | `#B45309` | `#E3A33B` | Low stock, offline, utang due |
| `danger`     | `#B91C1C` | `#EF5B5B` | Refund, void, errors          |

All text and background pairs must pass 4.5:1 contrast. The hex values are a starting point, so check every pair in both themes before locking them in.

### Typography

- **Font:** Inter, bundled for offline use. Tabular numbers (`font-variant-numeric: tabular-nums`) for all money.
- **Scale:** 12 / 14 / 16 (body) / 20 / 24 / 32 / 40 (sale total and change).

### Spacing and shape

- 4 px base grid: 4, 8, 12, 16, 24, 32, 48.
- Radius: 8 px for inputs and buttons, 12 px for cards, 16 px for sheets.
- Elevation: one shadow level for cards, one for sheets and dialogs.

---

## 3. Icons: Solar

- **Web:** `@iconify/react` with the Solar collection **bundled locally** (`@iconify-json/solar`), so no icons are fetched at runtime.
- **Mobile:** Solar SVGs compiled into the app (via `react-native-svg`), so icons work offline.
- **One wrapper** in `packages/icons`: `<Icon name="cart" />` maps app names to Solar names, so screens never hard-code icon IDs.
- **Style:** `linear` by default; `bold` for the active tab and selected states.

| App name        | Solar icon (confirm exact names on the Solar icon set page) |
| --------------- | ----------------------------------------------------------- |
| home            | `solar:home-2-linear`                                       |
| sell            | `solar:cart-large-linear`                                   |
| products        | `solar:box-linear`                                          |
| stock           | `solar:clipboard-list-linear`                               |
| stock in        | `solar:box-minimalistic-linear`                             |
| low stock       | `solar:danger-triangle-linear`                              |
| utang           | `solar:notebook-linear`                                     |
| customer        | `solar:user-rounded-linear`                                 |
| reports         | `solar:chart-linear`                                        |
| receipt         | `solar:bill-list-linear`                                    |
| share           | `solar:share-linear`                                        |
| cash            | `solar:wad-of-money-linear`                                 |
| e-wallet        | `solar:wallet-linear`                                       |
| senior / PWD    | `solar:accessibility-linear`                                |
| refund          | `solar:undo-left-linear`                                    |
| search          | `solar:magnifer-linear`                                     |
| favorite        | `solar:star-linear`                                         |
| online / synced | `solar:cloud-check-linear`                                  |
| offline         | `solar:cloud-cross-linear`                                  |
| syncing         | `solar:refresh-linear`                                      |
| history         | `solar:history-linear`                                      |
| settings        | `solar:settings-linear`                                     |
| sign out        | `solar:logout-2-linear`                                     |

---

## 4. Phone app

### 4.1 Layout

Portrait, with a bottom tab bar:

```
┌───────────────────────────────┐
│ Tindahan ni Aling Rosa  ● Online│  ← store name + sync pill
├───────────────────────────────┤
│ [🔍 Search item            ]  │
│ [★ Fav][Drinks][Snacks][Yosi] │
│ ┌─────────┐┌─────────┐        │
│ │Coke mismo││Kopiko   │        │
│ │ ₱20.00  ││ ₱8 / ₱90│  ← piece / pack
│ └─────────┘└─────────┘        │
│ ┌─────────┐┌─────────┐        │
│ │Marlboro ││Lucky Me │        │
│ │₱10 / ₱180││ ₱15.00 │        │
│ └─────────┘└─────────┘        │
├───────────────────────────────┤
│  3 items           ₱56.00  [ Bayad → ] │ ← cart bar, tap to expand
├───────────────────────────────┤
│ Sell   Utang   Stock   Home  ⋯ │ ← tab bar
└───────────────────────────────┘
```

- Tapping a product adds **one piece**. Products with a pack show two buttons on their tile: **piece** and **pack**.
- The cart bar expands into a bottom sheet to change quantities or remove items.
- `⋯ More` holds Reports, Sales history, Products, Settings and Sign out.

### 4.2 Screen list

| #   | Screen            | Notes                                                                                                                                                                              |
| --- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Welcome           | "Continue with Google"; "You don't have access" for any account that isn't the Owner                                                                                               |
| 2   | **Sell** (main)   | Layout above                                                                                                                                                                       |
| 3   | Cart sheet        | Quantities, piece/pack switch, item discount, remove                                                                                                                               |
| 4   | **Payment**       | Amount due; Cash (keypad with quick amounts: exact, ₱50, ₱100, ₱200, ₱500, ₱1000), GCash, Maya (reference), **Utang** (pick or add customer), or a mix; Senior/PWD discount button |
| 5   | Senior/PWD sheet  | Senior or PWD, ID number, name; shows the discount and VAT removed before confirming                                                                                               |
| 6   | **Sale complete** | Big "Sukli: ₱44.00"; receipt preview; **Share receipt** · New sale (auto-advance after 10 s)                                                                                       |
| 7   | **Utang list**    | Customers sorted by balance or oldest unpaid; total owed at the top; search                                                                                                        |
| 8   | Utang customer    | Balance, history (what they took, what they paid), **Record payment**, share statement                                                                                             |
| 9   | **Stock**         | Low-stock list first ("Bibilhin"), then all products with quantity; share list                                                                                                     |
| 10  | Stock in          | Pick product, quantity in packs or pieces, optional new cost, optional note ("Puregold")                                                                                           |
| 11  | Correct stock     | Pick product, new count or change, reason (expired, damaged, lost, own use, count correction)                                                                                      |
| 12  | **Home**          | Today: sales, profit, number of sales, cash expected, GCash/Maya, utang added and collected; sync status                                                                           |
| 13  | Sales history     | Last 90 days, search by receipt number or item; open a sale to re-share, void or refund                                                                                            |
| 14  | Refund / void     | Pick items and quantities, reason, put back in stock toggle                                                                                                                        |
| 15  | End of day        | Day summary, optional cash count, cash in/out                                                                                                                                      |
| 16  | Products          | List, add and edit (name, category, piece price, cost, pack size and pack price, reorder level, photo)                                                                             |
| 17  | Settings          | Store details, tax rate, Senior/PWD rate, payment options, receipt footer, theme, sign out                                                                                         |

### 4.3 Core flow: making a sale

```mermaid
flowchart TD
  A[Sell screen] --> B[Add items: tap tile piece or pack / search / favorites]
  B --> C[Bayad]
  C --> D{Senior or PWD?}
  D -- Yes --> E[Enter ID number and name] --> F
  D -- No --> F[Choose payment: cash, GCash, Maya, utang, or a mix]
  F --> G{Paid in full?}
  G -- No --> F
  G -- Yes --> H[Save sale on the phone<br/>+ queue upload]
  H --> I[Sale complete: show sukli]
  I --> J[Share receipt / New sale]
  J --> A
```

### 4.4 Sync status pill (always in the header)

| State              | Look                                         | Tap opens                                                      |
| ------------------ | -------------------------------------------- | -------------------------------------------------------------- |
| Online, all synced | Green dot + `cloud-check` · "Online"         | Sync details                                                   |
| Syncing            | Spinning `refresh` · "Syncing 3…"            | Sync details                                                   |
| Offline            | Amber `cloud-cross` · "Offline · 14 waiting" | "Sales are saved on this phone and will upload automatically." |
| Error              | Red `danger-triangle` · "2 need attention"   | List of failed items with reason and Retry                     |

### 4.5 Behavior rules

- **Long-press** a cart line to remove it. Swipe-to-delete is avoided because it's easy to trigger by accident.
- **Haptic feedback** on add-to-cart and payment complete.
- **Search** matches as you type (local SQLite, under 100 ms) and shows recently sold items first.
- **Out of stock** shows a warning on the tile but still allows the sale (never block a sale).
- **Utang over the credit limit** shows a warning with the current balance; the Owner decides.
- The cart survives the app being closed or the phone locking.

---

## 5. Web app (desktop)

### 5.1 Layout

```
┌───────────────────────────────────────────────────────────────┐
│ [Logo] Store name                                   [Avatar ▾]│  ← top bar
├──────────────┬────────────────────────────────────────────────┤
│ Home         │                                                │
│ Sell         │   Page title                  [Primary action] │
│ Sales        │   ──────────────────────────────────────────── │
│ Products     │   Filters / tabs                               │
│ Stock        │                                                │
│ Utang        │   Content (table, form or charts)              │
│ Reports      │                                                │
│ ──────────── │                                                │
│ History      │                                                │
│ Settings     │                                                │
└──────────────┴────────────────────────────────────────────────┘
```

- Below 1024 px the sidebar collapses to icons; below 768 px it becomes a drawer, so the web app also works on a phone browser.

### 5.2 Sitemap

| Section  | Pages                                                                                                                              |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Sign in  | Continue with Google · No access · Signed out                                                                                      |
| Home     | Today's sales and profit, low stock, utang total and oldest unpaid, 7/30-day trend, best sellers, phone sync                       |
| Sell     | Product grid with search on the left, cart on the right; same payment and receipt steps as the phone                               |
| Sales    | List (filters: date, payment method, Senior/PWD, needs review) · Sale detail (items, payments, refunds, receipt)                   |
| Products | List · Add/edit (incl. tingi) · Categories · CSV import/export · Price history                                                     |
| Stock    | Stock levels · Low stock · Stock in · Corrections · Movement history                                                               |
| Utang    | Customers and balances · Customer detail · Record payment · Statement                                                              |
| Reports  | Sales & profit, Products, Categories, Payments, Utang, Senior/PWD, Refunds & voids, Stock value · CSV export                       |
| History  | Price changes, voids, refunds, stock corrections, utang adjustments, settings changes                                              |
| Settings | Store details · Tax · Senior/PWD · Payment options · Receipt (live preview) · Reorder default · Theme · Devices (sign a phone out) |

### 5.3 Home wireframe

```
┌ Sales today ─┐┌ Profit today ┐┌ Sales count ┐┌ Utang owed ─┐
│  ₱3,840      ││  ₱720        ││  86         ││  ₱2,150     │
│  ▲ 8% vs last││  ▲ 5%        ││  ▲ 3%       ││  12 people  │
└──────────────┘└──────────────┘└─────────────┘└─────────────┘
┌ Sales trend (7d | 30d) ─────────────────┐┌ Low stock (Bibilhin) ─┐
│   bar chart, sales and profit per day   ││ Coke mismo   4 left   │
│                                         ││ Marlboro     1 pack   │
└─────────────────────────────────────────┘└───────────────────────┘
┌ Oldest unpaid utang ────────────┐┌ Phone ───────────────────────┐
│ Mang Ben    ₱560   21 days      ││ P1 ● Synced 2 min ago         │
└─────────────────────────────────┘└───────────────────────────────┘
```

### 5.4 Web patterns

- **Tables:** sortable, paginated, sticky header, row click opens detail, filter state kept in the URL.
- **Forms:** labels above inputs, inline validation on blur, a summary of errors on submit, Save disabled while saving.
- **Empty states:** say what the page is for and give the next step ("No products yet. Add your first product or import a CSV.").
- **Destructive actions:** a confirm dialog that names the item ("Void receipt P1-000123? Stock and utang will be put back.").
- **Toasts** for success; **inline banners** for errors that need action.

---

## 6. Receipt (softcopy)

Rendered from one data model to an **image** (share on the phone), a **PDF** (share or download) and an **HTML preview** in settings. Sized like a narrow receipt so it reads well in Messenger or Viber.

```
     TINDAHAN NI ALING ROSA
   123 Purok 4, Brgy. San Jose
        0917 000 0000
--------------------------------
Receipt: P1-000123
Date: 2026-12-02 14:32
--------------------------------
Marlboro Red (pack)
  1 x 180.00             180.00
Kopiko Black (piece)
  3 x 8.00                24.00
--------------------------------
Subtotal                 204.00
VAT 12% removed          -21.86
Senior 20% (ID 1234)     -36.43
TOTAL                  ₱ 145.71
Cash                     200.00
Change                    54.29
--------------------------------
        Salamat po!
   This is not an official receipt.
```

Tax and Senior/PWD lines only appear when they apply. The "not an official receipt" line stays until the client confirms their BIR setup (PRD risk 4).

---

## 7. Accessibility checklist

- [ ] Every icon-only button has an accessible label ("Remove Kopiko Black from sale").
- [ ] Color is never the only signal (sync status has icon + text; utang due has text).
- [ ] Focus order and visible focus ring on web; full keyboard use of tables, dialogs and menus.
- [ ] Font scaling up to 200% on the phone without clipping totals.
- [ ] Minimum touch target 48 dp; 8 dp spacing between targets.
- [ ] Money is read correctly by screen readers ("one hundred forty-nine pesos and thirty-five centavos").

---

## 8. Copy and tone

- Short, plain, friendly: "Sale saved. It'll upload when you're back online."
- Errors say **what happened and what to do**: "Couldn't share the receipt. Try again, or save it to the phone."
- Never blame the user. Never show raw error codes (log them to Sentry).

---

## 9. Glossary

| Term     | Meaning                                                     |
| -------- | ----------------------------------------------------------- |
| Sale     | One completed customer transaction                          |
| Tingi    | Selling by the piece from a pack (e.g. one cigarette stick) |
| Utang    | Goods taken on credit; the customer pays later              |
| Sukli    | Change given back to the customer                           |
| Void     | Cancel a whole sale rung up by mistake                      |
| Refund   | Return money (or reduce utang) for part or all of a sale    |
| Stock in | Adding stock after a restock trip                           |
| Device   | A phone or browser where the Owner signed in (`P1`, `W1`)   |
| Movement | One row in the stock history                                |
