# @sms/design-tokens

Colors, type, spacing, radius, depth and motion for the web app and (later) the phone app. One source: `src/tokens.ts`.

## Direction

|               |                                                                                                               |
| ------------- | ------------------------------------------------------------------------------------------------------------- |
| **Product**   | Selling and record-keeping for one sari-sari store owner, at the counter on a phone and at home on a computer |
| **Character** | Practical, neighborly, exact with money                                                                       |
| **World**     | The store window: hand-lettered price signs, the utang notebook, paper receipts                               |
| **Moments**   | The paper receipt (thermal paper, mono ink) and peso figures set in mono                                      |
| **Signature** | The torn receipt edge, only on receipt-like things                                                            |

Chrome stays quiet: warm-neutral surfaces, three text roles, one **ember-orange accent** used for the primary action, the current page and key figures. Type is **Figtree** for the interface and **IBM Plex Mono** for prices and receipts, both bundled with `@fontsource` (no font CDN).

## Use

- Web: `import '@sms/design-tokens/tokens.css'` (done in `apps/web/src/main.tsx`), then `var(--color-accent)`, `var(--space-4)`, `var(--radius-md)` and so on.
- Code: `import { colors, space } from '@sms/design-tokens'`.
- Dark mode follows the device; `data-theme="light" | "dark"` on `<html>` overrides it.

## Change a token

1. Edit `src/tokens.ts`.
2. Run `pnpm --filter @sms/design-tokens generate` to rewrite `tokens.css`.
3. `pnpm --filter @sms/design-tokens test` checks the CSS is up to date, every text and accent pair passes WCAG AA contrast in both themes, and spacing stays on the 4px grid.
