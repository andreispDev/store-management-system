# 04 — UI and UX Plan

> Two apps, one design language. The Admin Web is for **reading and managing**; the POS is for **speed under pressure**.

---

## 1. UX principles

1. **The cashier is never blocked.** No spinner stops a sale. Offline, sync errors and slow networks all happen in the background.
2. **Big, obvious, forgiving.** POS touch targets are at least 48 dp (primary buttons 56 dp). Every destructive action can be undone or needs confirmation.
3. **Show the state of the system.** The sync status, branch, cashier and shift are always visible on the POS.
4. **Numbers first.** Prices, totals and change use large tabular figures.
5. **No scanner, so search must be great.** Instant local search, category tabs, favorites and recent items.
6. **Same words everywhere.** "Sale", "Refund", "Shift" mean the same thing on web and mobile (glossary in section 9).
7. **Accessible by default.** WCAG 2.1 AA contrast, full keyboard support on web, screen-reader labels on every icon button.

---

## 2. Design tokens (`packages/design-tokens`)

Shared by Tailwind (web) and NativeWind (mobile).

### Colors

| Token        | Light     | Dark      | Used for               |
| ------------ | --------- | --------- | ---------------------- |
| `bg`         | `#F7F8FA` | `#0F1115` | Page background        |
| `surface`    | `#FFFFFF` | `#181B21` | Cards, panels          |
| `border`     | `#E3E6EB` | `#2A2F38` | Dividers, inputs       |
| `text`       | `#14171C` | `#F2F4F7` | Body text              |
| `text-muted` | `#5B6372` | `#A0A8B5` | Labels, hints          |
| `primary`    | `#2563EB` | `#5B8DEF` | Main actions, links    |
| `success`    | `#15803D` | `#3FB66B` | Paid, synced, in stock |
| `warning`    | `#B45309` | `#E3A33B` | Low stock, offline     |
| `danger`     | `#B91C1C` | `#EF5B5B` | Refund, void, errors   |

All text and background pairs must pass 4.5:1 contrast. The hex values are a starting point, so check every pair in both themes before locking them in.

### Typography

- **Font:** Inter, bundled for offline use. Tabular numbers (`font-variant-numeric: tabular-nums`) for all money.
- **Scale:** 12 / 14 / 16 (body) / 20 / 24 / 32 / 40 (POS total).

### Spacing and shape

- 4 px base grid: 4, 8, 12, 16, 24, 32, 48.
- Radius: 8 px for inputs and buttons, 12 px for cards, 16 px for sheets.
- Elevation: one shadow level for cards, one for dialogs.

---

## 3. Icons: Solar

- **Web:** `@iconify/react` with the Solar collection **bundled locally** (`@iconify-json/solar`), so no icons are fetched at runtime.
- **Mobile:** Solar SVGs compiled into the app (via `react-native-svg`), so icons work offline.
- **One wrapper** in `packages/icons`: `<Icon name="cart" />` maps app names to Solar names, so screens never hard-code icon IDs.
- **Style:** `linear` by default; `bold` for the active nav item and selected states.

| App name        | Solar icon (confirm exact names on the Solar icon set page) |
| --------------- | ----------------------------------------------------------- |
| dashboard       | `solar:widget-linear`                                       |
| pos / sale      | `solar:cart-large-linear`                                   |
| products        | `solar:box-linear`                                          |
| inventory       | `solar:clipboard-list-linear`                               |
| transfer        | `solar:transfer-horizontal-linear`                          |
| purchasing      | `solar:delivery-linear`                                     |
| reports         | `solar:chart-linear`                                        |
| customers       | `solar:users-group-rounded-linear`                          |
| staff           | `solar:shield-user-linear`                                  |
| branches        | `solar:shop-linear`                                         |
| devices         | `solar:tablet-linear`                                       |
| receipt         | `solar:bill-list-linear`                                    |
| print           | `solar:printer-linear`                                      |
| cash            | `solar:wad-of-money-linear`                                 |
| card            | `solar:card-linear`                                         |
| e-wallet        | `solar:wallet-linear`                                       |
| refund          | `solar:undo-left-linear`                                    |
| search          | `solar:magnifer-linear`                                     |
| favorite        | `solar:star-linear`                                         |
| online / synced | `solar:cloud-check-linear`                                  |
| offline         | `solar:cloud-cross-linear`                                  |
| syncing         | `solar:refresh-linear`                                      |
| warning         | `solar:danger-triangle-linear`                              |
| lock            | `solar:lock-keyhole-linear`                                 |
| alerts          | `solar:bell-linear`                                         |
| audit log       | `solar:history-linear`                                      |
| settings        | `solar:settings-linear`                                     |
| sign out        | `solar:logout-2-linear`                                     |

---

## 4. Admin Web

### 4.1 Layout

```
┌──────────────────────────────────────────────────────────────────┐
│ [Logo] Store name     [Branch: All branches ▾]   🔔  [Avatar ▾] │  ← top bar
├──────────────┬───────────────────────────────────────────────────┤
│ Dashboard    │                                                   │
│ Sales        │   Page title                     [Primary action] │
│ Products     │   ─────────────────────────────────────────────   │
│ Inventory    │   Filters / tabs                                  │
│ Purchasing   │                                                   │
│ Customers    │   Content (table, form or charts)                 │
│ Reports      │                                                   │
│ ──────────── │                                                   │
│ Staff        │                                                   │
│ Branches     │                                                   │
│ Devices      │                                                   │
│ Audit log    │                                                   │
│ Settings     │                                                   │
└──────────────┴───────────────────────────────────────────────────┘
```

- The **branch switcher** filters every page. The choice is remembered per user.
- Nav items are hidden when the role has no access (see the permission matrix in [02-ARCHITECTURE.md](02-ARCHITECTURE.md#44-permission-matrix)).
- Below 1024 px the sidebar collapses to icons; below 768 px it becomes a drawer.

### 4.2 Sitemap

| Section    | Pages                                                                                                                             |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Sign in    | Continue with Google · No access · Signed out                                                                                     |
| Dashboard  | KPIs, sales trend, top products, low stock, device status, open shifts                                                            |
| Sales      | List (filters: date, branch, cashier, payment, status, needs review) · Sale detail (items, payments, refunds, receipt preview)    |
| Products   | List · Create/edit · Categories · Tax rates · CSV import/export · Price history                                                   |
| Inventory  | Stock levels · Movement ledger · Adjust stock · Stock counts · Transfers                                                          |
| Purchasing | Suppliers · Purchase orders · Receive goods                                                                                       |
| Customers  | List · Detail with history                                                                                                        |
| Reports    | Sales, Products, Categories, Cashiers, Payments, Hourly heatmap, Inventory valuation, Refunds & voids, Tax · each with CSV export |
| Staff      | List · Invite · Edit roles per branch · Set/reset PIN · Deactivate                                                                |
| Branches   | List · Create/edit                                                                                                                |
| Devices    | List with sync health · Register instructions · Deactivate                                                                        |
| Audit log  | Filterable, read-only                                                                                                             |
| Settings   | Business profile · Receipt template (live preview) · Payment methods · Discount rules · POS behavior · Theme                      |

### 4.3 Dashboard wireframe

```
┌ Revenue today ┐┌ Transactions ┐┌ Avg. basket ┐┌ Items sold ┐
│  ₱48,210      ││  312         ││  ₱154.52    ││  1,044     │
│  ▲ 8% vs last ││  ▲ 3%        ││  ▲ 5%       ││  ▼ 2%      │
└───────────────┘└──────────────┘└─────────────┘└────────────┘
┌ Sales trend (7d | 30d | 90d) ─────────────┐┌ Top products ────────┐
│   line chart, one line per branch         ││ 1. Coke 1.5L   ₱6,200│
│                                           ││ 2. ...               │
└───────────────────────────────────────────┘└──────────────────────┘
┌ Low stock ───────────────┐┌ Devices ──────────────────────────────┐
│ Rice 5kg   B01   3 left  ││ B01-T01  ● Synced 1 min ago           │
│ ...          [View all]  ││ B02-T01  ● Offline · 14 sales queued  │
└──────────────────────────┘└───────────────────────────────────────┘
```

### 4.4 Web patterns

- **Tables:** sortable, paginated on the server, sticky header, row click opens detail, filter state kept in the URL (so it can be shared and bookmarked).
- **Forms:** labels above inputs, inline validation on blur, a summary of errors on submit, Save disabled while saving.
- **Empty states:** say what the page is for and give the next step ("No products yet. Add your first product or import a CSV.").
- **Destructive actions:** confirm dialog that names the item ("Deactivate device B02-T01? It will stop syncing and erase its local data next time it connects.").
- **Toasts** for success; **inline banners** for errors that need action.

---

## 5. POS app (mobile)

### 5.1 Layouts

**Tablet, landscape (primary):**

```
┌──────────────────────────────────────────────────────────────────┐
│ B01 · Front counter   Cashier: Ana   Shift #42   ● Online   🔒  │
├───────────────────────────────────────────┬──────────────────────┤
│ [🔍 Search name or SKU            ]       │ Current sale         │
│ [★ Favorites][Drinks][Snacks][Rice][...]  │ Coke 1.5L   ×2  130  │
│ ┌──────┐┌──────┐┌──────┐┌──────┐          │ Rice 5kg    ×1  310  │
│ │ img  ││ img  ││ img  ││ img  │          │ ...                  │
│ │Coke  ││Sprite││Chips ││Bread │          │──────────────────────│
│ │ 65.00││ 60.00││ 35.00││ 55.00│          │ Subtotal       440.00│
│ └──────┘└──────┘└──────┘└──────┘          │ Discount        -0.00│
│ ┌──────┐┌──────┐ ...                      │ Tax (incl.)     47.14│
│                                           │ TOTAL         ₱440.00│
│                                           │ [Hold] [Discount]    │
│                                           │ [      CHARGE      ] │
└───────────────────────────────────────────┴──────────────────────┘
```

**Phone, portrait:** product grid fills the screen; the cart is a **bottom sheet** showing item count and total, which expands on tap. Charge button always visible.

### 5.2 Screen list

| #   | Screen                      | Notes                                                                                                       |
| --- | --------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 1   | Welcome / device setup      | Only on a new or wiped device: "Manager: sign in with Google to set up this device"                         |
| 2   | Choose branch & name device | Manager picks branch, enters device name                                                                    |
| 3   | **PIN lock**                | Grid of cashier names (from branch staff) → 4–6 digit keypad                                                |
| 4   | Open shift                  | Enter starting cash; skip if a shift is already open on this device                                         |
| 5   | **Sell** (main)             | Layout above                                                                                                |
| 6   | Product detail sheet        | Quantity stepper, line discount, note                                                                       |
| 7   | **Payment**                 | Amount due, method tabs, cash keypad with quick-tender buttons (exact, next 50, next 100, …), split payment |
| 8   | **Sale complete**           | Big "Change: ₱60.00", buttons: Print · Share PDF · New sale (auto-advance after 10 s)                       |
| 9   | Manager approval            | PIN pad overlay for discounts over the limit, voids, refunds                                                |
| 10  | Sales history               | Recent sales (30 days, from local DB), search by receipt number                                             |
| 11  | Sale detail                 | Reprint, share, start refund                                                                                |
| 12  | Refund                      | Pick items and quantities, reason, restock toggle, manager PIN                                              |
| 13  | Shift summary               | X-report; pay in / pay out                                                                                  |
| 14  | Close shift                 | Count cash by denomination, shows expected vs counted, Z-report print                                       |
| 15  | Sync status                 | Queued items, last sync, "Retry now", items needing attention                                               |
| 16  | Device settings             | Printer pairing + test print, auto-lock time, about/version                                                 |

### 5.3 Core flow: making a sale

```mermaid
flowchart TD
  A[PIN unlock] --> B{Shift open?}
  B -- No --> C[Open shift: enter float] --> D
  B -- Yes --> D[Sell screen]
  D --> E[Add items: tap tile / search / favorites / type SKU]
  E --> F{Discount over limit?}
  F -- Yes --> G[Manager PIN] --> H
  F -- No --> H[Charge]
  H --> I[Choose payment method(s)]
  I --> J{Paid in full?}
  J -- No --> I
  J -- Yes --> K[Save sale locally<br/>+ queue upload]
  K --> L[Sale complete: show change]
  L --> M[Print / Share PDF / Skip]
  M --> D
```

### 5.4 Sync status pill (always in the header)

| State              | Look                                        | Tap opens                                                                 |
| ------------------ | ------------------------------------------- | ------------------------------------------------------------------------- |
| Online, all synced | Green dot + `cloud-check` · "Online"        | Sync status screen                                                        |
| Syncing            | Spinning `refresh` · "Syncing 3…"           | Sync status screen                                                        |
| Offline            | Amber `cloud-cross` · "Offline · 14 queued" | Explains: "Sales are saved on this device and will upload automatically." |
| Error              | Red `danger-triangle` · "2 need attention"  | List of failed items with reason and Retry                                |

### 5.5 POS behavior rules

- **Auto-lock** after the configured idle time (default 2 min). The cart is kept.
- **Long-press** a cart line to remove it. Swipe-to-delete is avoided because it's easy to trigger by accident at a busy counter.
- **Haptic feedback** on add-to-cart and payment complete.
- **Search** matches name and SKU as you type (local SQLite, under 100 ms) and shows recently sold items first.
- **Printer offline?** The sale still completes. Show "Printer not connected" with Retry and Share PDF.
- **Low stock** shows a small badge on the tile; **out of stock** shows a warning but still allows the sale (never block a sale).

---

## 6. Receipt layout (58/80 mm)

```
        [LOGO]
     STORE NAME
   Branch name · address
   Tax ID: 000-000-000
--------------------------------
Receipt: B01-T02-000123
Date: 2026-12-02 14:32
Cashier: Ana     Device: T02
--------------------------------
Coke 1.5L
  2 x 65.00              130.00
Rice 5kg
  1 x 310.00             310.00
--------------------------------
Subtotal                 440.00
Discount                   0.00
VAT 12% (incl.)           47.14
TOTAL                 ₱ 440.00
Cash                     500.00
Change                    60.00
--------------------------------
   Thank you! Footer text
   Return policy text
```

The same data model renders to **ESC/POS** (thermal printer), **PDF** (share sheet) and an **HTML preview** in Admin Web settings.

---

## 7. Accessibility checklist

- [ ] Every icon-only button has an accessible label ("Remove Coke 1.5L from sale").
- [ ] Color is never the only signal (sync status has icon + text).
- [ ] Focus order and visible focus ring on web; full keyboard use of tables, dialogs and menus.
- [ ] Dynamic type / font scaling supported up to 200% on mobile without clipping totals.
- [ ] Minimum touch target 48 dp; 8 dp spacing between targets.
- [ ] Money is read correctly by screen readers ("four hundred forty pesos").

---

## 8. Copy and tone

- Short, plain, active: "Sale saved. It'll upload when you're back online."
- Errors say **what happened and what to do**: "Printer not found. Check it's on and paired, then tap Retry."
- Never blame the user. Never show raw error codes on the POS (log them to Sentry).

---

## 9. Glossary

| Term     | Meaning                                                                     |
| -------- | --------------------------------------------------------------------------- |
| Sale     | One completed customer transaction                                          |
| Void     | Cancel a sale **before** payment completes                                  |
| Refund   | Return money for part or all of a completed sale                            |
| Shift    | A cashier's working session on one device, from opening float to cash count |
| Float    | Starting cash in the drawer                                                 |
| Variance | Counted cash minus expected cash                                            |
| Device   | A registered POS tablet or phone                                            |
| Movement | One row in the stock ledger                                                 |
