import { describe, expect, it } from 'vitest';

import { InvalidAmountError, InvalidQuantityError } from './errors';
import { calculateSaleTotals, quantityToThousandths } from './totals';

describe('quantityToThousandths', () => {
  it('converts whole and decimal quantities', () => {
    expect(quantityToThousandths(2)).toBe(2_000);
    expect(quantityToThousandths(1.25)).toBe(1_250);
    expect(quantityToThousandths(0.001)).toBe(1);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('rejects %d', (quantity) => {
    expect(() => quantityToThousandths(quantity)).toThrow(InvalidQuantityError);
  });

  it('rejects more than 3 decimal places', () => {
    expect(() => quantityToThousandths(1.2345)).toThrow(InvalidQuantityError);
  });
});

describe('calculateSaleTotals', () => {
  it('returns zeros for an empty cart', () => {
    expect(calculateSaleTotals({ lines: [], pricesIncludeTax: true })).toEqual({
      lines: [],
      subtotalMinor: 0,
      discountMinor: 0,
      taxMinor: 0,
      totalMinor: 0,
    });
  });

  it('adds tax on top for tax-exclusive prices', () => {
    const totals = calculateSaleTotals({
      pricesIncludeTax: false,
      lines: [{ unitPriceMinor: 6_500, quantity: 2, taxRatePercent: 12 }],
    });
    expect(totals).toMatchObject({
      subtotalMinor: 13_000,
      discountMinor: 0,
      taxMinor: 1_560,
      totalMinor: 14_560,
    });
  });

  it('keeps tax inside the total for tax-inclusive prices (the receipt example)', () => {
    const totals = calculateSaleTotals({
      pricesIncludeTax: true,
      lines: [
        { unitPriceMinor: 6_500, quantity: 2, taxRatePercent: 12 }, // Coke 1.5L × 2
        { unitPriceMinor: 31_000, quantity: 1, taxRatePercent: 12 }, // Rice 5kg × 1
      ],
    });
    expect(totals.subtotalMinor).toBe(44_000);
    expect(totals.lines.map((line) => line.taxMinor)).toEqual([1_393, 3_321]);
    expect(totals.taxMinor).toBe(4_714);
    expect(totals.totalMinor).toBe(44_000);
  });

  it('applies line discounts, then shares the sale discount across lines', () => {
    const totals = calculateSaleTotals({
      pricesIncludeTax: true,
      saleDiscount: { type: 'fixed', amountMinor: 1_400 },
      lines: [
        {
          unitPriceMinor: 10_000,
          quantity: 1,
          taxRatePercent: 0,
          discount: { type: 'percent', percent: 10 },
        },
        { unitPriceMinor: 5_000, quantity: 1, taxRatePercent: 0 },
      ],
    });

    // After line discounts: 9,000 and 5,000. Sale discount 1,400 split 9:5 → 900 and 500.
    expect(totals.lines).toEqual([
      {
        baseMinor: 10_000,
        lineDiscountMinor: 1_000,
        saleDiscountShareMinor: 900,
        taxMinor: 0,
        totalMinor: 8_100,
      },
      {
        baseMinor: 5_000,
        lineDiscountMinor: 0,
        saleDiscountShareMinor: 500,
        taxMinor: 0,
        totalMinor: 4_500,
      },
    ]);
    expect(totals.subtotalMinor).toBe(15_000);
    expect(totals.discountMinor).toBe(2_400);
    expect(totals.totalMinor).toBe(12_600);
  });

  it('calculates tax on the discounted amount', () => {
    const totals = calculateSaleTotals({
      pricesIncludeTax: false,
      saleDiscount: { type: 'percent', percent: 50 },
      lines: [{ unitPriceMinor: 10_000, quantity: 1, taxRatePercent: 12 }],
    });
    expect(totals.taxMinor).toBe(600); // 12% of 5,000, not of 10,000
    expect(totals.totalMinor).toBe(5_600);
  });

  it('handles weighed items with decimal quantities', () => {
    const totals = calculateSaleTotals({
      pricesIncludeTax: true,
      lines: [{ unitPriceMinor: 8_000, quantity: 1.25, taxRatePercent: 0 }], // 1.25 kg
    });
    expect(totals.totalMinor).toBe(10_000);
  });

  it('rejects invalid prices and quantities', () => {
    expect(() =>
      calculateSaleTotals({
        pricesIncludeTax: true,
        lines: [{ unitPriceMinor: -1, quantity: 1, taxRatePercent: 0 }],
      }),
    ).toThrow(InvalidAmountError);
    expect(() =>
      calculateSaleTotals({
        pricesIncludeTax: true,
        lines: [{ unitPriceMinor: 100, quantity: 0, taxRatePercent: 0 }],
      }),
    ).toThrow(InvalidQuantityError);
  });
});
