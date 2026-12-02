/**
 * Fixed facts about the store. They're constants, not settings: the app is built
 * for one small store in the Philippines (see docs/01-PRD.md).
 */
import { formatMoney, THOUSANDTHS_PER_PERCENT } from './money';

/** The store's currency: Philippine peso. */
export const STORE_CURRENCY = 'PHP';

/** Locale for numbers and money, e.g. `₱1,234.50`. */
export const STORE_LOCALE = 'en-PH';

/** Time zone for "today", reports and receipts. */
export const STORE_TIME_ZONE = 'Asia/Manila';

/**
 * Formats centavos as pesos for display.
 *
 * @example
 * formatPeso(123_450); // "₱1,234.50"
 */
export function formatPeso(amountMinor: number): string {
  return formatMoney(amountMinor, { currency: STORE_CURRENCY, locale: STORE_LOCALE });
}

/**
 * Turns a percentage stored in thousandths back into the number people type.
 *
 * @example
 * thousandthsToPercent(12_000); // 12
 * thousandthsToPercent(7_500);  // 7.5
 */
export function thousandthsToPercent(thousandths: number): number {
  return thousandths / THOUSANDTHS_PER_PERCENT;
}
