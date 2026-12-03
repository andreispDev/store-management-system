import {
  parseMoneyInput,
  STORE_LOCALE,
  STORE_TIME_ZONE,
  toBaseQuantity,
  type SoldAs,
  type TingiProduct,
} from '@sms/shared';
import { z } from 'zod';

// ---------------------------------------------------------------------------
// Database rows
// ---------------------------------------------------------------------------

/** A row of the `stock_levels` view (active, stock-tracked products). */
export const stockLevelSchema = z.object({
  product_id: z.string(),
  quantity_on_hand: z.number(),
  reorder_level: z.number(),
  is_low: z.boolean(),
  updated_at: z.string().nullable(),
});

export type StockLevel = z.infer<typeof stockLevelSchema>;

export const STOCK_REASONS = [
  'opening_balance',
  'stock_in',
  'sale',
  'refund',
  'expired',
  'damaged',
  'lost',
  'own_use',
  'count_correction',
] as const;

export type StockReason = (typeof STOCK_REASONS)[number];

export const movementSchema = z.object({
  id: z.string(),
  product_id: z.string(),
  quantity_delta: z.number(),
  reason: z.enum(STOCK_REASONS),
  unit_cost_minor: z.number().int().nullable(),
  note: z.string().nullable(),
  created_at: z.string(),
});

export type Movement = z.infer<typeof movementSchema>;

/** How each reason reads in the app. */
export const REASON_LABELS: Record<StockReason, string> = {
  opening_balance: 'Opening stock',
  stock_in: 'Stock in',
  sale: 'Sold',
  refund: 'Returned',
  expired: 'Expired',
  damaged: 'Damaged',
  lost: 'Lost',
  own_use: 'Own use',
  count_correction: 'Recount',
};

/** Reasons the Owner can pick on the "Correct stock" form. */
export const CORRECTION_REASONS = [
  'expired',
  'damaged',
  'lost',
  'own_use',
  'count_correction',
] as const;
export type CorrectionReason = (typeof CORRECTION_REASONS)[number];

// ---------------------------------------------------------------------------
// Status and formatting
// ---------------------------------------------------------------------------

export type StockStatus = 'out' | 'low' | 'ok';

/** Out of stock at 0 or below, low at or below the reorder level. */
export function stockStatus(level: Pick<StockLevel, 'quantity_on_hand' | 'is_low'>): StockStatus {
  if (level.quantity_on_hand <= 0) return 'out';
  return level.is_low ? 'low' : 'ok';
}

const dateFormat = new Intl.DateTimeFormat(STORE_LOCALE, {
  timeZone: STORE_TIME_ZONE,
  dateStyle: 'medium',
  timeStyle: 'short',
});

/** "Dec 3, 2026, 2:32 PM", always in store time (Asia/Manila). */
export function formatStoreTime(iso: string): string {
  return dateFormat.format(new Date(iso));
}

// ---------------------------------------------------------------------------
// The stock in / correct forms
// ---------------------------------------------------------------------------

const MEASURE_UNITS = new Set(['kg', 'g', 'l', 'ml']);

/**
 * Reads a quantity as typed. Weighed and measured units allow up to 3 decimals;
 * counted units (pieces, sticks, packs) must be whole.
 *
 * @returns The number, or null if it isn't a valid amount above 0 (or 0 when `allowZero`).
 */
export function parseQuantity(
  text: string,
  baseUnit: string,
  soldAs: SoldAs,
  allowZero = false,
): number | null {
  const trimmed = text.trim();
  const decimals = soldAs === 'base' && MEASURE_UNITS.has(baseUnit);
  const pattern = decimals ? /^\d{1,6}(\.\d{1,3})?$/ : /^\d{1,6}$/;
  if (!pattern.test(trimmed)) return null;
  const value = Number(trimmed);
  return value > 0 || (allowZero && value === 0) ? value : null;
}

/** "Enter a whole number" or "Enter a number with up to 3 decimals". */
export function quantityHint(baseUnit: string, soldAs: SoldAs): string {
  return soldAs === 'base' && MEASURE_UNITS.has(baseUnit)
    ? 'Enter an amount, for example 1.5.'
    : 'Enter a whole number, for example 12.';
}

export interface StockInValues {
  productId: string;
  quantity: string;
  unit: SoldAs;
  cost: string;
  note: string;
}

export type StockInWrite = {
  product_id: string;
  quantity_delta: number;
  reason: 'stock_in';
  unit_cost_minor: number | null;
  note: string | null;
};

/**
 * Checks the Stock in form and converts it to a movement in base units.
 * A cost entered per pack becomes a cost per piece (rounded to the centavo).
 */
export function validateStockIn(
  values: StockInValues,
  product: TingiProduct | null,
):
  | { ok: true; write: StockInWrite }
  | { ok: false; errors: Partial<Record<'productId' | 'quantity' | 'cost', string>> } {
  const errors: Partial<Record<'productId' | 'quantity' | 'cost', string>> = {};
  if (!product) errors.productId = 'Choose a product.';
  const quantity = product ? parseQuantity(values.quantity, product.baseUnit, values.unit) : null;
  if (product && quantity === null) errors.quantity = quantityHint(product.baseUnit, values.unit);
  const cost = values.cost.trim() ? parseMoneyInput(values.cost) : null;
  if (values.cost.trim() && cost === null) {
    errors.cost = 'Enter an amount in pesos, for example 8 or 7.50.';
  }
  if (!product || quantity === null || errors.cost) return { ok: false, errors };

  const perBase =
    cost === null
      ? null
      : values.unit === 'pack' && product.pack
        ? Math.round(cost / product.pack.size)
        : cost;
  return {
    ok: true,
    write: {
      product_id: values.productId,
      quantity_delta: toBaseQuantity(quantity, values.unit, product),
      reason: 'stock_in',
      unit_cost_minor: perBase,
      note: values.note.trim() || null,
    },
  };
}
