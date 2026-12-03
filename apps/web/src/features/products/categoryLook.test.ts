import { describe, expect, it } from 'vitest';

import { suggestCategoryLook } from './categoryLook';

describe('suggestCategoryLook', () => {
  it('suggests an icon and color from English or Filipino names', () => {
    expect(suggestCategoryLook('Drinks')).toEqual({ icon: 'bottle', color: 'sky' });
    expect(suggestCategoryLook('Inumin')).toEqual({ icon: 'bottle', color: 'sky' });
    expect(suggestCategoryLook('Kape at gatas')).toEqual({ icon: 'coffee', color: 'amber' });
    expect(suggestCategoryLook('Canned goods')).toEqual({ icon: 'chef', color: 'red' });
    expect(suggestCategoryLook('Yosi')).toEqual({ icon: 'fire', color: 'slate' });
    expect(suggestCategoryLook('Gulay')).toEqual({ icon: 'leaf', color: 'green' });
  });

  it('checks sweets before canned goods, so "Candy" is not a can', () => {
    expect(suggestCategoryLook('Candy')).toEqual({ icon: 'donut', color: 'pink' });
  });

  it('falls back to a bag in orange', () => {
    expect(suggestCategoryLook('')).toEqual({ icon: 'bag', color: 'orange' });
    expect(suggestCategoryLook('Misc')).toEqual({ icon: 'bag', color: 'orange' });
  });
});
