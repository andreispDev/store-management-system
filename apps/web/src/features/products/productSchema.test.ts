import { describe, expect, it } from 'vitest';

import {
  emptyProductForm,
  minorToInput,
  toProductForm,
  toTingiProduct,
  validateProduct,
  validateProductField,
  type Product,
} from './productSchema';

const cigarettes: Product = {
  id: 'p1',
  name: 'Marlboro Red',
  category_id: 'c6',
  base_unit: 'stick',
  price_minor: 1_000,
  cost_minor: 850,
  pack_name: 'pack',
  pack_size: 20,
  pack_price_minor: 18_000,
  reorder_level: null,
  is_favorite: true,
  is_active: true,
};

describe('minorToInput', () => {
  it('shows centavos the way people type pesos', () => {
    expect(minorToInput(1_950)).toBe('19.50');
    expect(minorToInput(2_000)).toBe('20.00');
    expect(minorToInput(null)).toBe('');
  });
});

describe('toProductForm and validateProduct', () => {
  it('round-trips a saved tingi product unchanged', () => {
    const { id: _id, ...write } = cigarettes;
    expect(validateProduct(toProductForm(cigarettes))).toEqual({ ok: true, write });
  });

  it('builds a product without a pack, cost or category', () => {
    const values = {
      ...emptyProductForm(),
      name: ' Coke Mismo ',
      baseUnit: 'bottle' as const,
      price: '20',
    };
    expect(validateProduct(values)).toEqual({
      ok: true,
      write: {
        name: 'Coke Mismo',
        category_id: null,
        base_unit: 'bottle',
        price_minor: 2_000,
        cost_minor: null,
        pack_name: null,
        pack_size: null,
        pack_price_minor: null,
        reorder_level: null,
        is_favorite: false,
        is_active: true,
      },
    });
  });

  it('drops the pack fields when "sold as a pack" is unticked', () => {
    const values = { ...toProductForm(cigarettes), soldByPack: false };
    const result = validateProduct(values);
    expect(result.ok && result.write.pack_size).toBeNull();
    expect(result.ok && result.write.pack_price_minor).toBeNull();
  });

  it('lists every problem with a message that says how to fix it', () => {
    const values = {
      ...emptyProductForm(),
      soldByPack: true,
      packName: '',
      packSize: '1',
      cost: 'abc',
      reorderLevel: '-2',
    };
    expect(validateProduct(values)).toEqual({
      ok: false,
      errors: {
        name: 'Enter the product name.',
        price: 'Enter the selling price.',
        cost: 'Enter an amount in pesos, for example 20 or 19.50.',
        packName: 'Enter what the pack is called, for example pack or box.',
        packSize: 'Enter how many pieces are in one pack, from 2 to 10000.',
        packPrice: 'Enter the price of a whole pack.',
        reorderLevel: 'Enter a number, for example 5, or leave it empty to use the store default.',
      },
    });
  });
});

describe('validateProductField', () => {
  const values = toProductForm(cigarettes);

  it('rejects prices with too many decimals', () => {
    expect(validateProductField('price', { ...values, price: '10.505' })).toMatch(
      'Enter an amount',
    );
    expect(validateProductField('packPrice', { ...values, packPrice: '180.5' })).toBeNull();
  });

  it('limits name lengths', () => {
    expect(validateProductField('name', { ...values, name: 'x'.repeat(81) })).toBe(
      'Use 80 characters or fewer.',
    );
    expect(validateProductField('packName', { ...values, packName: 'x'.repeat(21) })).toBe(
      'Use 20 characters or fewer.',
    );
  });
});

describe('toTingiProduct', () => {
  it('maps database columns to the shared tingi shape', () => {
    expect(toTingiProduct(cigarettes)).toEqual({
      baseUnit: 'stick',
      priceMinor: 1_000,
      pack: { name: 'pack', size: 20, priceMinor: 18_000 },
    });
    expect(
      toTingiProduct({ ...cigarettes, pack_name: null, pack_size: null, pack_price_minor: null })
        .pack,
    ).toBeNull();
  });
});
