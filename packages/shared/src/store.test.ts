import { describe, expect, it } from 'vitest';

import { formatPeso, STORE_CURRENCY, STORE_TIME_ZONE, thousandthsToPercent } from './store';

describe('store constants', () => {
  it('uses pesos and Manila time', () => {
    expect(STORE_CURRENCY).toBe('PHP');
    expect(STORE_TIME_ZONE).toBe('Asia/Manila');
  });
});

describe('formatPeso', () => {
  it('formats centavos as pesos with grouping', () => {
    expect(formatPeso(123_450)).toBe('₱1,234.50');
    expect(formatPeso(0)).toBe('₱0.00');
  });
});

describe('thousandthsToPercent', () => {
  it('turns stored thousandths back into a percentage', () => {
    expect(thousandthsToPercent(12_000)).toBe(12);
    expect(thousandthsToPercent(7_500)).toBe(7.5);
    expect(thousandthsToPercent(12_345)).toBe(12.345);
    expect(thousandthsToPercent(0)).toBe(0);
  });
});
