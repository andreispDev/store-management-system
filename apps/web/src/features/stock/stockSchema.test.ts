import type { TingiProduct } from '@sms/shared';
import { describe, expect, it } from 'vitest';

import { parseQuantity, stockStatus, validateStockIn } from './stockSchema';

const cigarettes: TingiProduct = {
  baseUnit: 'stick',
  priceMinor: 1_000,
  pack: { name: 'pack', size: 20, priceMinor: 18_000 },
};
const rice: TingiProduct = { baseUnit: 'kg', priceMinor: 5_200, pack: null };

describe('parseQuantity', () => {
  it('allows only whole numbers for counted units and packs', () => {
    expect(parseQuantity('12', 'stick', 'base')).toBe(12);
    expect(parseQuantity('2', 'kg', 'pack')).toBe(2);
    expect(parseQuantity('1.5', 'stick', 'base')).toBeNull();
  });

  it('allows up to 3 decimals for weights and volumes', () => {
    expect(parseQuantity('1.25', 'kg', 'base')).toBe(1.25);
    expect(parseQuantity('1.2345', 'kg', 'base')).toBeNull();
  });

  it('refuses zero unless asked (a recount of an empty shelf)', () => {
    expect(parseQuantity('0', 'stick', 'base')).toBeNull();
    expect(parseQuantity('0', 'stick', 'base', true)).toBe(0);
    expect(parseQuantity('', 'stick', 'base', true)).toBeNull();
    expect(parseQuantity('-3', 'stick', 'base')).toBeNull();
  });
});

describe('validateStockIn', () => {
  const values = {
    productId: 'p1',
    quantity: '2',
    unit: 'pack' as const,
    cost: '',
    note: ' Puregold ',
  };

  it('converts packs to pieces', () => {
    expect(validateStockIn(values, cigarettes)).toEqual({
      ok: true,
      write: {
        product_id: 'p1',
        quantity_delta: 40,
        reason: 'stock_in',
        unit_cost_minor: null,
        note: 'Puregold',
      },
    });
  });

  it('turns a cost per pack into a cost per piece', () => {
    const result = validateStockIn({ ...values, cost: '170' }, cigarettes);
    expect(result.ok && result.write.unit_cost_minor).toBe(850);
  });

  it('keeps a cost per piece as it is', () => {
    const result = validateStockIn(
      { ...values, unit: 'base', quantity: '1.5', cost: '48.50' },
      rice,
    );
    expect(result.ok && result.write).toMatchObject({
      quantity_delta: 1.5,
      unit_cost_minor: 4_850,
    });
  });

  it('lists the problems', () => {
    expect(validateStockIn({ ...values, quantity: 'x', cost: 'abc' }, cigarettes)).toEqual({
      ok: false,
      errors: {
        quantity: 'Enter a whole number, for example 12.',
        cost: 'Enter an amount in pesos, for example 8 or 7.50.',
      },
    });
    expect(validateStockIn(values, null)).toEqual({
      ok: false,
      errors: { productId: 'Choose a product.' },
    });
  });
});

describe('stockStatus', () => {
  it('is out at 0 or below, low at or under the level, otherwise in stock', () => {
    expect(stockStatus({ quantity_on_hand: 0, is_low: true })).toBe('out');
    expect(stockStatus({ quantity_on_hand: -2, is_low: true })).toBe('out');
    expect(stockStatus({ quantity_on_hand: 4, is_low: true })).toBe('low');
    expect(stockStatus({ quantity_on_hand: 40, is_low: false })).toBe('ok');
  });
});
