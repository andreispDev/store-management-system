import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

import { describe, expect, it } from 'vitest';

import { generateIconsModule } from './generate';
import { ICONS } from './icons.generated';
import { ICON_NAMES } from './names';

const require = createRequire(import.meta.url);
const solar = JSON.parse(readFileSync(require.resolve('@iconify-json/solar/icons.json'), 'utf8'));

describe('icons', () => {
  it('icons.generated.ts is up to date (run `pnpm --filter @sms/icons generate`)', () => {
    const committed = readFileSync(new URL('./icons.generated.ts', import.meta.url), 'utf8');
    expect(committed).toBe(generateIconsModule(solar));
  });

  it('has SVG data for every app icon, on Solar’s 24px grid', () => {
    for (const name of Object.keys(ICON_NAMES) as (keyof typeof ICON_NAMES)[]) {
      expect(ICONS[name].viewBox).toBe('0 0 24 24');
      expect(ICONS[name].body).toMatch(/^<(path|g|circle)/);
    }
  });

  it('refuses an icon name Solar does not have', () => {
    const empty = { prefix: 'solar', icons: {} };
    expect(() => generateIconsModule(empty)).toThrow(/Solar has no icon named/);
  });
});
