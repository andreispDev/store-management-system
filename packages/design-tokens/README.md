# @sms/design-tokens

Colors, type, spacing, radius, depth and motion for the web app and (later) the phone app. One source: `src/tokens.ts`.

## Direction

A clean, enterprise-grade app look (type and spacing modelled on vettedleads.app), branded in orange:

- **Surfaces:** near-neutral light and dark themes, hairline borders, three text roles.
- **Brand:** an **orange gradient** (`#fb923c → #f97316 → #ea580c`) on the primary button and the brand mark, with **dark text on it**, because white on bright orange fails WCAG 4.5:1.
- **Background:** a minimal orange glow at the top of the page (`--color-bg-glow`), and a faint dotted grid on the sign-in page.
- **Type:** **Geist** for the interface and **Geist Mono** for prices and receipts, both bundled with `@fontsource` (no font CDN). A compact app scale (13–15px UI, 26px page titles).
- **Moment:** the paper receipt (thermal paper, torn edge) stays light in both themes.

## Use

- Web: `import '@sms/design-tokens/tokens.css'` (done in `apps/web/src/main.tsx`), then `var(--color-accent-gradient)`, `var(--space-4)`, `var(--radius-btn)` and so on.
- Code: `import { colors, space } from '@sms/design-tokens'`.

## Light and dark

The app follows the device by default. A choice made with the theme toggle (or Settings → Appearance) is stored on the device and written to `<meta name="color-scheme">`; `tokens.css` follows that meta, and an inline script in `apps/web/index.html` applies it before the page draws. See `apps/web/src/lib/colorScheme.ts`.

## Change a token

1. Edit `src/tokens.ts`.
2. Run `pnpm --filter @sms/design-tokens generate` to rewrite `tokens.css`.
3. `pnpm --filter @sms/design-tokens test` checks the CSS is up to date, every text color and **every stop of the orange gradient** passes WCAG AA in both themes, and spacing stays on the 4px grid.
