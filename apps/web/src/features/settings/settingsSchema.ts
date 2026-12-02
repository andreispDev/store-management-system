import { percentToThousandths, thousandthsToPercent } from '@sms/shared';
import { z } from 'zod';

/**
 * The `store_settings` row as the database returns it.
 * Percentages are thousandths of a percent (12000 = 12%).
 */
export const storeSettingsSchema = z.object({
  name: z.string(),
  address: z.string().nullable(),
  contact: z.string().nullable(),
  tin: z.string().nullable(),
  tax_rate_thousandths: z.number().int(),
  tax_label: z.string(),
  sc_pwd_discount_thousandths: z.number().int(),
  sc_pwd_vat_exempt: z.boolean(),
  gcash_enabled: z.boolean(),
  maya_enabled: z.boolean(),
  utang_enabled: z.boolean(),
  receipt_footer: z.string(),
  default_reorder_level: z.number().int(),
});

export type StoreSettings = z.infer<typeof storeSettingsSchema>;

/** The columns the Settings page reads and writes. */
export const STORE_SETTINGS_COLUMNS = Object.keys(storeSettingsSchema.shape).join(', ');

/** What the form holds while the Owner edits: text exactly as typed, plus checkboxes. */
export interface SettingsFormValues {
  name: string;
  address: string;
  contact: string;
  tin: string;
  taxRate: string;
  taxLabel: string;
  scPwdRate: string;
  scPwdVatExempt: boolean;
  gcashEnabled: boolean;
  mayaEnabled: boolean;
  utangEnabled: boolean;
  receiptFooter: string;
  defaultReorderLevel: string;
}

/** Text fields that can have an error, in the order they appear on the page. */
export const TEXT_FIELDS = [
  'name',
  'address',
  'contact',
  'tin',
  'taxRate',
  'taxLabel',
  'scPwdRate',
  'receiptFooter',
  'defaultReorderLevel',
] as const;

export type TextField = (typeof TEXT_FIELDS)[number];

/** Maximum lengths, shared by the inputs (`maxLength`) and validation. */
export const MAX_LENGTH: Record<
  Exclude<TextField, 'taxRate' | 'scPwdRate' | 'defaultReorderLevel'>,
  number
> = {
  name: 80,
  address: 200,
  contact: 40,
  tin: 20,
  taxLabel: 20,
  receiptFooter: 120,
};

/** Converts the database row into form values. */
export function toFormValues(settings: StoreSettings): SettingsFormValues {
  return {
    name: settings.name,
    address: settings.address ?? '',
    contact: settings.contact ?? '',
    tin: settings.tin ?? '',
    taxRate: String(thousandthsToPercent(settings.tax_rate_thousandths)),
    taxLabel: settings.tax_label,
    scPwdRate: String(thousandthsToPercent(settings.sc_pwd_discount_thousandths)),
    scPwdVatExempt: settings.sc_pwd_vat_exempt,
    gcashEnabled: settings.gcash_enabled,
    mayaEnabled: settings.maya_enabled,
    utangEnabled: settings.utang_enabled,
    receiptFooter: settings.receipt_footer,
    defaultReorderLevel: String(settings.default_reorder_level),
  };
}

const PERCENT_PATTERN = /^\d{1,3}(\.\d{1,3})?$/;
const WHOLE_NUMBER_PATTERN = /^\d{1,6}$/;
const TIN_PATTERN = /^[0-9-]+$/;

/**
 * Reads a percentage as typed ("12", "7.5").
 *
 * @returns Thousandths of a percent, or `null` if it isn't 0 to 100 with at most 3 decimals.
 */
export function parsePercent(text: string): number | null {
  const trimmed = text.trim();
  if (!PERCENT_PATTERN.test(trimmed)) return null;
  const value = Number(trimmed);
  return value > 100 ? null : percentToThousandths(value);
}

/**
 * Checks one text field.
 *
 * @returns An error message that says how to fix it, or `null` if the value is fine.
 */
export function validateField(field: TextField, values: SettingsFormValues): string | null {
  const value = values[field].trim();
  switch (field) {
    case 'name':
      if (!value) return 'Enter the store name.';
      return tooLong(field, value);
    case 'taxLabel':
      if (!value) return 'Enter a tax name, for example VAT.';
      return tooLong(field, value);
    case 'tin':
      if (value && !TIN_PATTERN.test(value))
        return 'Use digits and dashes only, for example 123-456-789-000.';
      return tooLong(field, value);
    case 'address':
    case 'contact':
    case 'receiptFooter':
      return tooLong(field, value);
    case 'taxRate':
    case 'scPwdRate':
      return parsePercent(value) === null
        ? 'Enter a percentage from 0 to 100, for example 12 or 7.5.'
        : null;
    case 'defaultReorderLevel':
      return WHOLE_NUMBER_PATTERN.test(value) ? null : 'Enter a whole number, for example 5.';
  }
}

function tooLong(field: keyof typeof MAX_LENGTH, value: string): string | null {
  const max = MAX_LENGTH[field];
  return value.length > max ? `Use ${max} characters or fewer.` : null;
}

/** The columns the Owner can change, ready to send to the database. */
export type StoreSettingsUpdate = StoreSettings;

export type ValidationResult =
  | { ok: true; update: StoreSettingsUpdate }
  | { ok: false; errors: Partial<Record<TextField, string>> };

/**
 * Checks the whole form and converts it to a database update.
 *
 * Empty optional text becomes `null`. Percentages become thousandths.
 */
export function validateSettings(values: SettingsFormValues): ValidationResult {
  const errors: Partial<Record<TextField, string>> = {};
  for (const field of TEXT_FIELDS) {
    const error = validateField(field, values);
    if (error) errors[field] = error;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const optional = (text: string) => text.trim() || null;
  return {
    ok: true,
    update: {
      name: values.name.trim(),
      address: optional(values.address),
      contact: optional(values.contact),
      tin: optional(values.tin),
      // Both were checked above, so they're never null here.
      tax_rate_thousandths: parsePercent(values.taxRate)!,
      tax_label: values.taxLabel.trim(),
      sc_pwd_discount_thousandths: parsePercent(values.scPwdRate)!,
      sc_pwd_vat_exempt: values.scPwdVatExempt,
      gcash_enabled: values.gcashEnabled,
      maya_enabled: values.mayaEnabled,
      utang_enabled: values.utangEnabled,
      receipt_footer: values.receiptFooter.trim(),
      default_reorder_level: Number(values.defaultReorderLevel.trim()),
    },
  };
}
