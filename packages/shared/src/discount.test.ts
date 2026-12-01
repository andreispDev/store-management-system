import { describe, expect, it } from 'vitest';

import { calculateDiscount, needsManagerApproval } from './discount';
import { InvalidAmountError, InvalidRateError } from './errors';

describe('calculateDiscount', () => {
  it('returns zero when there is no discount', () => {
    expect(calculateDiscount(44_000, undefined)).toBe(0);
  });

  it('takes a percentage off', () => {
    expect(calculateDiscount(44_000, { type: 'percent', percent: 10 })).toBe(4_400);
  });

  it('rounds percentage discounts half away from zero', () => {
    // 999 × 12.5% = 124.875 → 125
    expect(calculateDiscount(999, { type: 'percent', percent: 12.5 })).toBe(125);
  });

  it('takes a fixed amount off', () => {
    expect(calculateDiscount(10_000, { type: 'fixed', amountMinor: 500 })).toBe(500);
  });

  it('never takes off more than the amount itself', () => {
    expect(calculateDiscount(300, { type: 'fixed', amountMinor: 500 })).toBe(300);
  });

  it('rejects invalid discounts', () => {
    expect(() => calculateDiscount(1_000, { type: 'fixed', amountMinor: -1 })).toThrow(
      InvalidAmountError,
    );
    expect(() => calculateDiscount(1_000, { type: 'percent', percent: 150 })).toThrow(
      InvalidRateError,
    );
    expect(() => calculateDiscount(-1, undefined)).toThrow(InvalidAmountError);
  });
});

describe('needsManagerApproval', () => {
  it('allows discounts up to the limit', () => {
    expect(needsManagerApproval(0, 10_000, 10)).toBe(false);
    expect(needsManagerApproval(1_000, 10_000, 10)).toBe(false);
  });

  it('requires approval above the limit', () => {
    expect(needsManagerApproval(1_001, 10_000, 10)).toBe(true);
  });

  it('requires approval for any discount when the limit is 0%', () => {
    expect(needsManagerApproval(1, 10_000, 0)).toBe(true);
  });
});
