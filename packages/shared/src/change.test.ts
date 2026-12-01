import { describe, expect, it } from 'vitest';

import { calculateChangeDue } from './change';
import { InsufficientPaymentError, InvalidAmountError } from './errors';

describe('calculateChangeDue', () => {
  it('returns the difference between cash given and the total', () => {
    expect(calculateChangeDue(44_000, 50_000)).toBe(6_000);
  });

  it('returns zero for exact payment', () => {
    expect(calculateChangeDue(44_000, 44_000)).toBe(0);
  });

  it('rejects payments smaller than the total, keeping both amounts on the error', () => {
    try {
      calculateChangeDue(44_000, 40_000);
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(InsufficientPaymentError);
      expect(error).toMatchObject({ totalMinor: 44_000, tenderedMinor: 40_000 });
    }
  });

  it('rejects invalid amounts', () => {
    expect(() => calculateChangeDue(-1, 0)).toThrow(InvalidAmountError);
    expect(() => calculateChangeDue(100, 1.5)).toThrow(InvalidAmountError);
  });
});
