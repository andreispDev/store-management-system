/**
 * Discounts on a line or on a whole sale.
 */
import {
  assertNonNegativeMinor,
  divideAndRound,
  ONE_HUNDRED_PERCENT,
  percentToThousandths,
} from './money';

/** A discount is either a percentage off, or a fixed amount off. */
export type Discount =
  | {
      type: 'percent';
      /** Percentage off, from 0 to 100, e.g. `10` for 10%. */
      percent: number;
    }
  | {
      type: 'fixed';
      /** Amount off in minor units. Capped at the amount being discounted. */
      amountMinor: number;
    };

/**
 * Works out how much a discount takes off an amount.
 *
 * A discount can never be more than the amount itself, so a line can't go below zero.
 *
 * @param baseMinor - The amount being discounted, in minor units.
 * @param discount - The discount to apply, or `undefined` for none.
 * @returns The discount in minor units, between 0 and `baseMinor`.
 *
 * @example
 * calculateDiscount(44_000, { type: 'percent', percent: 10 }); // 4_400
 * calculateDiscount(300, { type: 'fixed', amountMinor: 500 }); // 300 (capped)
 */
export function calculateDiscount(baseMinor: number, discount: Discount | undefined): number {
  assertNonNegativeMinor(baseMinor, 'baseMinor');
  if (!discount) return 0;

  if (discount.type === 'percent') {
    const rate = percentToThousandths(discount.percent);
    return divideAndRound(baseMinor * rate, ONE_HUNDRED_PERCENT);
  }

  assertNonNegativeMinor(discount.amountMinor, 'discount.amountMinor');
  return Math.min(discount.amountMinor, baseMinor);
}
