import { describe, expect, it } from 'vitest';

import { InvalidAmountError, InvalidRateError } from './errors';
import { calculateTax } from './tax';

describe('calculateTax', () => {
  describe('tax-exclusive prices', () => {
    it('adds tax on top of the price', () => {
      expect(calculateTax(10_000, 12, false)).toEqual({
        netMinor: 10_000,
        taxMinor: 1_200,
        grossMinor: 11_200,
      });
    });

    it('rounds tax half away from zero', () => {
      // 999 × 7.5% = 74.925 → 75
      expect(calculateTax(999, 7.5, false).taxMinor).toBe(75);
    });
  });

  describe('tax-inclusive prices', () => {
    it('finds the tax already inside the price', () => {
      expect(calculateTax(11_200, 12, true)).toEqual({
        netMinor: 10_000,
        taxMinor: 1_200,
        grossMinor: 11_200,
      });
    });

    it('rounds the tax portion to a whole minor unit', () => {
      // 44,000 × 12 / 112 = 4,714.29 → 4,714
      expect(calculateTax(44_000, 12, true)).toEqual({
        netMinor: 39_286,
        taxMinor: 4_714,
        grossMinor: 44_000,
      });
    });
  });

  it('returns zero tax for a 0% rate', () => {
    expect(calculateTax(5_000, 0, true).taxMinor).toBe(0);
    expect(calculateTax(5_000, 0, false).taxMinor).toBe(0);
  });

  it('rejects negative amounts and invalid rates', () => {
    expect(() => calculateTax(-1, 12, false)).toThrow(InvalidAmountError);
    expect(() => calculateTax(100, 120, false)).toThrow(InvalidRateError);
  });
});
