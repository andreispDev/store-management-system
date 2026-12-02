import { describe, expect, it } from 'vitest';

import {
  parsePercent,
  toFormValues,
  validateField,
  validateSettings,
  type StoreSettings,
} from './settingsSchema';

const stored: StoreSettings = {
  name: 'Tindahan ni Aling Rosa',
  address: null,
  contact: '0917 000 0000',
  tin: null,
  tax_rate_thousandths: 0,
  tax_label: 'VAT',
  sc_pwd_discount_thousandths: 20_000,
  sc_pwd_vat_exempt: true,
  gcash_enabled: true,
  maya_enabled: false,
  utang_enabled: true,
  receipt_footer: 'Salamat po!',
  default_reorder_level: 5,
};

describe('parsePercent', () => {
  it('reads whole and decimal percentages', () => {
    expect(parsePercent('12')).toBe(12_000);
    expect(parsePercent(' 7.5 ')).toBe(7_500);
    expect(parsePercent('0')).toBe(0);
    expect(parsePercent('100')).toBe(100_000);
  });

  it('rejects anything that is not 0 to 100 with at most 3 decimals', () => {
    for (const text of ['', 'abc', '-1', '100.5', '101', '12.3456', '12%', '1e2']) {
      expect(parsePercent(text)).toBeNull();
    }
  });
});

describe('toFormValues and validateSettings', () => {
  it('round-trips stored settings unchanged', () => {
    const result = validateSettings(toFormValues(stored));
    expect(result).toEqual({ ok: true, update: stored });
  });

  it('shows percentages the way people type them', () => {
    const values = toFormValues({ ...stored, tax_rate_thousandths: 12_000 });
    expect(values.taxRate).toBe('12');
    expect(values.scPwdRate).toBe('20');
  });

  it('turns an edited tax rate into thousandths and trims text', () => {
    const values = { ...toFormValues(stored), taxRate: '12', name: '  New Name  ', address: '  ' };
    const result = validateSettings(values);
    expect(result.ok && result.update.tax_rate_thousandths).toBe(12_000);
    expect(result.ok && result.update.name).toBe('New Name');
    expect(result.ok && result.update.address).toBeNull();
  });

  it('lists every problem with a message that says how to fix it', () => {
    const values = {
      ...toFormValues(stored),
      name: ' ',
      taxRate: '150',
      tin: 'ABC',
      defaultReorderLevel: '2.5',
    };
    const result = validateSettings(values);
    expect(result).toEqual({
      ok: false,
      errors: {
        name: 'Enter the store name.',
        tin: 'Use digits and dashes only, for example 123-456-789-000.',
        taxRate: 'Enter a percentage from 0 to 100, for example 12 or 7.5.',
        defaultReorderLevel: 'Enter a whole number, for example 5.',
      },
    });
  });
});

describe('validateField', () => {
  const values = toFormValues(stored);

  it('requires a tax name', () => {
    expect(validateField('taxLabel', { ...values, taxLabel: '' })).toBe(
      'Enter a tax name, for example VAT.',
    );
  });

  it('limits text length', () => {
    expect(validateField('receiptFooter', { ...values, receiptFooter: 'x'.repeat(121) })).toBe(
      'Use 120 characters or fewer.',
    );
    expect(
      validateField('receiptFooter', { ...values, receiptFooter: 'x'.repeat(120) }),
    ).toBeNull();
  });

  it('accepts a TIN with digits and dashes', () => {
    expect(validateField('tin', { ...values, tin: '123-456-789-000' })).toBeNull();
  });
});
