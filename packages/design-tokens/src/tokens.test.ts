import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { toCss } from './css';
import { colors, radius, space } from './tokens';

/** WCAG relative luminance of a #rrggbb color. */
function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

describe('tokens.css', () => {
  it('is up to date with tokens.ts (run `pnpm --filter @sms/design-tokens generate`)', () => {
    const committed = readFileSync(new URL('../tokens.css', import.meta.url), 'utf8');
    expect(committed).toBe(toCss());
  });

  it('defines light and dark themes, with dark following the device or data-theme', () => {
    const css = toCss();
    expect(css).toContain('--color-accent: #b9471a;');
    expect(css).toContain('@media (prefers-color-scheme: dark)');
    expect(css).toContain(":root[data-theme='dark']");
    expect(css).toContain('--space-4: 16px;');
  });
});

describe('contrast (WCAG 2.1 AA)', () => {
  for (const [name, theme] of Object.entries(colors)) {
    it(`${name}: body text, secondary and muted text read on page and cards`, () => {
      for (const surface of [theme.bg, theme.surface]) {
        expect(contrast(theme.text, surface)).toBeGreaterThanOrEqual(7);
        expect(contrast(theme.textSecondary, surface)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(theme.textMuted, surface)).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`${name}: the accent works as a button and as link text`, () => {
      expect(contrast(theme.onAccent, theme.accent)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.accentInk, theme.bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.accentInk, theme.surface)).toBeGreaterThanOrEqual(4.5);
    });

    it(`${name}: status colors and input borders are visible`, () => {
      expect(contrast(theme.positive, theme.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.negative, theme.surface)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.borderStrong, theme.surface)).toBeGreaterThanOrEqual(3);
      expect(contrast(theme.paperInk, theme.paper)).toBeGreaterThanOrEqual(7);
    });
  }
});

describe('scales', () => {
  it('keeps spacing on the 4px grid', () => {
    for (const value of Object.values(space)) expect(value % 4).toBe(0);
  });

  it('keeps radii at least 4px', () => {
    for (const value of Object.values(radius)) expect(value).toBeGreaterThanOrEqual(4);
  });
});
