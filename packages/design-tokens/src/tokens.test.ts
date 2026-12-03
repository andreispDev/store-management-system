import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { toCss } from './css';
import { categoryColors, colors, radius, space } from './tokens';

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

  it('follows the device by default and the color-scheme meta when the user picks a theme', () => {
    const css = toCss();
    expect(css).toContain('color-scheme: light dark;');
    expect(css).toContain('@media (prefers-color-scheme: dark)');
    expect(css).toContain(":root:has(> head > meta[name='color-scheme'][content='dark'])");
    expect(css).toContain(":root:has(> head > meta[name='color-scheme'][content='light'])");
    expect(css).toContain('--color-accent-gradient: linear-gradient(');
    expect(css).toContain('--space-4: 16px;');
  });
});

/** Every #rrggbb color inside a CSS gradient. */
function gradientStops(gradient: string): string[] {
  return gradient.match(/#[0-9a-f]{6}/gi) ?? [];
}

describe('contrast (WCAG 2.1 AA)', () => {
  for (const [name, theme] of Object.entries(colors)) {
    it(`${name}: body text, secondary and muted text read on page and cards`, () => {
      for (const surface of [theme.bg, theme.surface]) {
        expect(contrast(theme.text, surface)).toBeGreaterThanOrEqual(7);
        expect(contrast(theme.textSecondary, surface)).toBeGreaterThanOrEqual(4.5);
        expect(contrast(theme.textMuted, surface)).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`${name}: button text reads on every stop of the orange gradient, also on hover`, () => {
      const stops = [
        ...gradientStops(theme.accentGradient),
        ...gradientStops(theme.accentGradientHover),
      ];
      expect(stops.length).toBeGreaterThanOrEqual(6);
      for (const stop of stops) expect(contrast(theme.onAccent, stop)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.onAccent, theme.accentFrom)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.onAccent, theme.accentTo)).toBeGreaterThanOrEqual(4.5);
    });

    it(`${name}: the accent works as link text`, () => {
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

describe('category colors', () => {
  for (const [name, color] of Object.entries(categoryColors)) {
    it(`${name}: the icon is visible on its tile in both themes (3:1)`, () => {
      expect(contrast(color.light.fg, color.light.bg)).toBeGreaterThanOrEqual(3);
      expect(contrast(color.dark.fg, color.dark.bg)).toBeGreaterThanOrEqual(3);
    });
  }

  it('matches the colors the database accepts', () => {
    const migration = readFileSync(
      new URL('../../../supabase/migrations/20261206000100_category_icons.sql', import.meta.url),
      'utf8',
    );
    const allowed = /color in \(([^)]*)\)/.exec(migration)?.[1] ?? '';
    const sqlKeys = [...allowed.matchAll(/'([a-z]+)'/g)].map((m) => m[1]).sort();
    expect(sqlKeys).toEqual(Object.keys(categoryColors).sort());
  });
});

describe('scales', () => {
  it('keeps spacing on the 4px grid', () => {
    for (const value of Object.values(space)) expect(value % 4).toBe(0);
  });

  it('keeps radii at least 4px', () => {
    for (const value of Object.values(radius)) expect(value).toBeGreaterThanOrEqual(4);
  });
});
