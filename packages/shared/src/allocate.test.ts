import { describe, expect, it } from 'vitest';

import { allocateProportionally } from './allocate';
import { InvalidAmountError } from './errors';

describe('allocateProportionally', () => {
  it('splits exactly when shares divide evenly', () => {
    expect(allocateProportionally(1_000, [300, 700])).toEqual([300, 700]);
  });

  it('gives leftover units to the largest remainders', () => {
    // 10 × 1/3 = 3.33, 10 × 2/3 = 6.67 → [3, 7]
    expect(allocateProportionally(10, [1, 2])).toEqual([3, 7]);
    // Remainders 3/7, 6/7, 5/7 → leftover 2 goes to the 2nd and 3rd parts.
    expect(allocateProportionally(10, [1, 2, 4])).toEqual([1, 3, 6]);
  });

  it('breaks ties in favour of earlier parts', () => {
    expect(allocateProportionally(100, [1, 1, 1])).toEqual([34, 33, 33]);
    expect(allocateProportionally(2, [1, 1, 1])).toEqual([1, 1, 0]);
  });

  it('always adds up to the total', () => {
    const parts = allocateProportionally(9_999, [137, 2_901, 44, 7_000]);
    expect(parts.reduce((sum, part) => sum + part, 0)).toBe(9_999);
  });

  it('gives nothing to zero-weight parts', () => {
    expect(allocateProportionally(50, [0, 5])).toEqual([0, 50]);
  });

  it('returns zeros when there is nothing to split', () => {
    expect(allocateProportionally(0, [0, 0])).toEqual([0, 0]);
    expect(allocateProportionally(0, [])).toEqual([]);
  });

  it('rejects splitting an amount when every weight is zero', () => {
    expect(() => allocateProportionally(5, [0, 0])).toThrow(InvalidAmountError);
  });

  it('rejects negative or fractional inputs', () => {
    expect(() => allocateProportionally(-1, [1])).toThrow(InvalidAmountError);
    expect(() => allocateProportionally(10, [1, -1])).toThrow(InvalidAmountError);
    expect(() => allocateProportionally(10, [0.5])).toThrow(InvalidAmountError);
  });
});
