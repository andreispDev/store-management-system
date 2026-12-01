import { describe, expect, it } from 'vitest';

import { InvalidAmountError, InvalidRateError } from './errors';
import {
  assertMinor,
  assertNonNegativeMinor,
  divideAndRound,
  formatMoney,
  parseMoneyInput,
  percentToThousandths,
} from './money';

describe('divideAndRound', () => {
  it('rounds halves away from zero', () => {
    expect(divideAndRound(5, 2)).toBe(3);
    expect(divideAndRound(-5, 2)).toBe(-3);
  });

  it('rounds below a half down and above a half up', () => {
    expect(divideAndRound(4, 3)).toBe(1);
    expect(divideAndRound(5, 3)).toBe(2);
  });

  it('returns exact results unchanged', () => {
    expect(divideAndRound(6, 3)).toBe(2);
    expect(divideAndRound(0, 7)).toBe(0);
  });

  it('rejects numerators that are not safe whole numbers', () => {
    expect(() => divideAndRound(1.5, 2)).toThrow(InvalidAmountError);
    expect(() => divideAndRound(Number.MAX_SAFE_INTEGER * 2, 2)).toThrow(InvalidAmountError);
  });

  it('rejects a zero, negative or fractional denominator', () => {
    expect(() => divideAndRound(1, 0)).toThrow(InvalidAmountError);
    expect(() => divideAndRound(1, -2)).toThrow(InvalidAmountError);
    expect(() => divideAndRound(1, 1.5)).toThrow(InvalidAmountError);
  });
});

describe('assertMinor', () => {
  it('accepts whole numbers, including negatives', () => {
    expect(() => assertMinor(0)).not.toThrow();
    expect(() => assertMinor(-500)).not.toThrow();
  });

  it('rejects fractions, NaN and infinity', () => {
    expect(() => assertMinor(19.5)).toThrow(InvalidAmountError);
    expect(() => assertMinor(Number.NaN)).toThrow(InvalidAmountError);
    expect(() => assertMinor(Number.POSITIVE_INFINITY, 'total')).toThrow(/total/);
  });
});

describe('assertNonNegativeMinor', () => {
  it('accepts zero and positive whole numbers', () => {
    expect(() => assertNonNegativeMinor(0)).not.toThrow();
  });

  it('rejects negative amounts', () => {
    expect(() => assertNonNegativeMinor(-1)).toThrow(InvalidAmountError);
  });
});

describe('percentToThousandths', () => {
  it('converts whole and decimal percentages', () => {
    expect(percentToThousandths(12)).toBe(12_000);
    expect(percentToThousandths(7.5)).toBe(7_500);
    expect(percentToThousandths(12.345)).toBe(12_345);
  });

  it('accepts the limits 0 and 100', () => {
    expect(percentToThousandths(0)).toBe(0);
    expect(percentToThousandths(100)).toBe(100_000);
  });

  it('rejects values outside 0–100 and NaN', () => {
    expect(() => percentToThousandths(-1)).toThrow(InvalidRateError);
    expect(() => percentToThousandths(101)).toThrow(InvalidRateError);
    expect(() => percentToThousandths(Number.NaN)).toThrow(InvalidRateError);
  });

  it('rejects more than 3 decimal places', () => {
    expect(() => percentToThousandths(12.3456)).toThrow(InvalidRateError);
  });
});

describe('formatMoney', () => {
  it('formats minor units as currency with 2 decimals by default', () => {
    expect(formatMoney(1999, { currency: 'USD', locale: 'en-US' })).toBe('$19.99');
  });

  it('supports currencies without minor units', () => {
    expect(formatMoney(500, { currency: 'JPY', locale: 'en-US', minorUnits: 0 })).toBe('¥500');
  });

  it('rejects fractional minor units', () => {
    expect(() => formatMoney(1.5, { currency: 'USD' })).toThrow(InvalidAmountError);
  });
});

describe('parseMoneyInput', () => {
  it.each([
    ['19.99', 1999],
    ['19.9', 1990],
    ['19', 1900],
    ['19.', 1900],
    ['.5', 50],
    ['1,234.50', 123_450],
    [' 5 ', 500],
    ['0', 0],
  ])('parses %j as %d', (input, expected) => {
    expect(parseMoneyInput(input)).toBe(expected);
  });

  it.each(['', '.', 'abc', '-5', '19.999', '1.2.3', '99999999999999999'])('rejects %j', (input) => {
    expect(parseMoneyInput(input)).toBeNull();
  });

  it('respects currencies without minor units', () => {
    expect(parseMoneyInput('500', 0)).toBe(500);
    expect(parseMoneyInput('500.5', 0)).toBeNull();
  });
});
