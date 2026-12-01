# 07 — Coding Standards

> Goal: **any developer can open any file and understand it in a few minutes.** Readable beats clever.

---

## 1. General rules

1. **TypeScript strict mode** everywhere. No `any`; use `unknown` and narrow it.
2. **Name things for what they mean**, not how they work: `calculateChangeDue`, not `calc2`.
3. **Small functions** that do one thing. If a function needs a comment to explain _what_ each part does, split it.
4. **Comments explain _why_,** not _what_. The code shows what.
5. **No magic numbers.** Put them in named constants: `const MAX_PIN_ATTEMPTS = 5`.
6. **Validate at the edges** with Zod: form input, API responses, RPC payloads, CSV imports. Inside the app, trust the types.
7. **Money is always an integer of minor units** (`totalMinor: number`), formatted only for display via `formatMoney()` in `packages/shared`.
8. **Fail loudly in development, gracefully for users.** Log errors to Sentry; show users a clear message and next step.

---

## 2. Documentation rules

| What                                              | How                                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Every exported function, hook, component and type | A **TSDoc** comment: one-line summary, `@param`, `@returns`, `@example` when helpful |
| Every feature folder                              | A short `README.md`: purpose, main files, data it reads and writes                   |
| Every SQL migration                               | Header comment: what and why                                                         |
| Every SQL function and trigger                    | A comment block above it: purpose, who can call it, side effects                     |
| Big decisions                                     | An **ADR** (Architecture Decision Record) in `docs/adr/NNNN-title.md`                |

Example:

```ts
/**
 * Calculates the change to give back to the customer.
 *
 * @param totalMinor - Sale total in minor units (e.g. cents).
 * @param tenderedMinor - Cash handed over by the customer, in minor units.
 * @returns The change in minor units. Never negative.
 * @throws {InsufficientPaymentError} If the customer paid less than the total.
 *
 * @example
 * calculateChangeDue(44_000, 50_000); // 6_000 (60.00)
 */
export function calculateChangeDue(totalMinor: number, tenderedMinor: number): number {
  if (tenderedMinor < totalMinor) {
    throw new InsufficientPaymentError(totalMinor, tenderedMinor);
  }
  return tenderedMinor - totalMinor;
}
```

---

## 3. Project structure: feature folders

Group code **by feature**, not by file type:

```
apps/web/src/features/products/
├── README.md               # What this feature does
├── api.ts                  # Supabase queries for products
├── schemas.ts              # Zod schemas for product forms
├── hooks/useProducts.ts    # TanStack Query hooks
├── components/ProductForm.tsx
├── pages/ProductsPage.tsx
└── __tests__/ProductForm.test.tsx
```

- A feature may import from `packages/*` and `src/components`, **not** from another feature's internals. Shared code moves to `packages/shared` or `src/components`.

---

## 4. Naming

| Thing                  | Style                       | Example                       |
| ---------------------- | --------------------------- | ----------------------------- |
| Files: components      | `PascalCase.tsx`            | `CartPanel.tsx`               |
| Files: everything else | `camelCase.ts`              | `receiptNumber.ts`            |
| Components, types      | `PascalCase`                | `SaleItem`                    |
| Functions, variables   | `camelCase`                 | `addItemToCart`               |
| Constants              | `UPPER_SNAKE_CASE`          | `MAX_PIN_ATTEMPTS`            |
| Booleans               | `is/has/can/should` prefix  | `isOffline`, `canRefund`      |
| Event handlers         | `handle` + event            | `handleChargePress`           |
| Hooks                  | `use` + noun                | `useSyncStatus`               |
| SQL                    | `snake_case`; tables plural | `sale_items`, `record_sale()` |

---

## 5. React and React Native

- Function components and hooks only.
- **Server data** with TanStack Query (web) or PowerSync `useQuery` (mobile). **UI state** with `useState` or a small Zustand store. Don't copy server data into global state.
- Components over ~150 lines get split.
- Every interactive element has an accessible label.
- Icons only through `<Icon name="…" />` from `packages/icons`.
- Colors, spacing and fonts only through design tokens, never raw hex values in components.

---

## 6. SQL and database

- One change per migration file; never edit a migration that has been merged.
- Every new table: RLS **enabled**, policies written, **pgTAP tests** for allowed _and_ denied access.
- `security definer` functions always `set search_path = ''` and fully qualify names.
- Keep business rules that protect money and stock in the database (triggers and RPCs); the apps can check early for a better user experience, but the database has the final say.

---

## 7. Testing

| Layer             | Tool                                | Must cover                                                    |
| ----------------- | ----------------------------------- | ------------------------------------------------------------- |
| `packages/shared` | Vitest                              | 100% of money, tax, discount, change and receipt-number logic |
| Web components    | Vitest + React Testing Library      | Forms, validation, permission-based UI                        |
| Web end to end    | Playwright                          | Sign in (mocked), create product, run report                  |
| Mobile            | Jest + React Native Testing Library | Cart, payment, PIN lock, offline queue                        |
| Database          | pgTAP                               | RLS policies, triggers, RPCs (including idempotency)          |

Test names read like sentences: `it("rejects a refund larger than the quantity sold")`.

---

## 8. Git and reviews

- Conventional Commits, small PRs (aim for < 400 changed lines).
- PR description says **what and why**, and how to test.
- At least one review before merging (self-review checklist when working solo).

---

## 9. Tooling

| Tool                                                   | Status                                                                                          | When it's used                                                                                                                                                                                                       |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ESLint, Prettier, TypeScript strict, commitlint, Husky | Planned in E1                                                                                   | Every commit and PR                                                                                                                                                                                                  |
| **Modern Web Guidance** (Google Chrome team skill)     | ✅ Installed 2026-12-02 in `.agents/skills/modern-web-guidance` (linked into `.claude/skills/`) | Before building any **Admin Web** UI: dialogs, tables, forms, validation, dark mode, accessibility, performance, dates and time zones. Search the guide first, then follow it. Not used for React Native, SQL or CI. |
| **unslop** Claude Code plugin (`unslop@heydamir`)      | ✅ Installed 2026-12-02 (user scope)                                                            | Design pass on finished screens: Admin Web pages, especially the dashboard and reports, and the POS layouts. It audits for generic "AI-looking" UI and suggests a direction before changing anything.                |
| `/security-review` in Claude Code                      | Available                                                                                       | Before every release                                                                                                                                                                                                 |

**Telemetry note:** Modern Web Guidance sends anonymous usage data to Google. To opt out, set `DISABLE_TELEMETRY=1` in your shell profile.
