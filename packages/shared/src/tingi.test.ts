import { describe, expect, it } from 'vitest';

import { InvalidAmountError, InvalidQuantityError } from './errors';
import {
  describeStock,
  formatUnits,
  packSavingsMinor,
  pluralizeUnit,
  PRODUCT_UNITS,
  toBaseQuantity,
  unitPriceFor,
  type TingiProduct,
} from './tingi';

const cigarettes: TingiProduct = {
  baseUnit: 'stick',
  priceMinor: 1_000,
  pack: { name: 'pack', size: 20, priceMinor: 18_000 },
};
const cola: TingiProduct = { baseUnit: 'bottle', priceMinor: 2_000, pack: null };
const rice: TingiProduct = { baseUnit: 'kg', priceMinor: 5_200, pack: null };

describe('PRODUCT_UNITS', () => {
  it('lists every base unit once', () => {
    expect(new Set(PRODUCT_UNITS).size).toBe(PRODUCT_UNITS.length);
    expect(PRODUCT_UNITS).toContain('sachet');
  });
});

describe('toBaseQuantity', () => {
  it('converts packs to pieces and leaves pieces alone', () => {
    expect(toBaseQuantity(2, 'pack', cigarettes)).toBe(40);
    expect(toBaseQuantity(3, 'base', cigarettes)).toBe(3);
    expect(toBaseQuantity(1.25, 'base', rice)).toBe(1.25);
  });

  it('refuses to sell a pack of a product that has none', () => {
    expect(() => toBaseQuantity(1, 'pack', cola)).toThrow(InvalidQuantityError);
  });

  it('refuses a pack smaller than 2', () => {
    const broken = { ...cigarettes, pack: { name: 'pack', size: 1, priceMinor: 1_000 } };
    expect(() => toBaseQuantity(1, 'pack', broken)).toThrow(InvalidQuantityError);
  });
});

describe('unitPriceFor', () => {
  it('uses the piece price or the pack price', () => {
    expect(unitPriceFor('base', cigarettes)).toBe(1_000);
    expect(unitPriceFor('pack', cigarettes)).toBe(18_000);
  });

  it('refuses a pack price when there is no pack', () => {
    expect(() => unitPriceFor('pack', cola)).toThrow(InvalidQuantityError);
  });
});

describe('packSavingsMinor', () => {
  it('shows how much a whole pack saves', () => {
    expect(packSavingsMinor({ priceMinor: 1_000, pack: cigarettes.pack! })).toBe(2_000);
  });

  it('is zero or negative when the pack is not cheaper', () => {
    expect(packSavingsMinor({ priceMinor: 900, pack: cigarettes.pack! })).toBe(0);
    expect(packSavingsMinor({ priceMinor: 800, pack: cigarettes.pack! })).toBe(-2_000);
  });

  it('rejects a negative pack price', () => {
    expect(() =>
      packSavingsMinor({ priceMinor: 1_000, pack: { name: 'pack', size: 20, priceMinor: -1 } }),
    ).toThrow(InvalidAmountError);
  });
});

describe('pluralizeUnit', () => {
  it('pluralizes counted units and pack names, not measures', () => {
    expect(pluralizeUnit('stick')).toBe('sticks');
    expect(pluralizeUnit('strip')).toBe('strips');
    expect(pluralizeUnit('box')).toBe('boxes');
    expect(pluralizeUnit('kg')).toBe('kg');
  });
});

describe('formatUnits', () => {
  it('pluralizes counted units but not weights and volumes', () => {
    expect(formatUnits(1, 'stick')).toBe('1 stick');
    expect(formatUnits(3, 'stick')).toBe('3 sticks');
    expect(formatUnits(2, 'pack')).toBe('2 packs');
    expect(formatUnits(2, 'box')).toBe('2 boxes');
    expect(formatUnits(1.5, 'kg')).toBe('1.5 kg');
    expect(formatUnits(500, 'ml')).toBe('500 ml');
  });
});

describe('describeStock', () => {
  it('shows packs and leftover pieces', () => {
    expect(describeStock(43, cigarettes)).toBe('2 packs + 3 sticks');
    expect(describeStock(20, cigarettes)).toBe('1 pack');
    expect(describeStock(5, cigarettes)).toBe('5 sticks');
  });

  it('shows plain units for products without a pack', () => {
    expect(describeStock(7, cola)).toBe('7 bottles');
    expect(describeStock(1, cola)).toBe('1 bottle');
    expect(describeStock(2.5, rice)).toBe('2.5 kg');
  });

  it('shows negative stock (after offline overselling) as plain units', () => {
    expect(describeStock(-2, cigarettes)).toBe('-2 sticks');
  });
});
