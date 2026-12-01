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

/**
 * Checks whether a discount is big enough to need a manager's PIN.
 *
 * The limit comes from Business settings (`max_discount_pct_without_approval`).
 *
 * @param discountMinor - The discount being given, in minor units.
 * @param baseMinor - The amount before the discount, in minor units.
 * @param maxPercentWithoutApproval - The largest discount a cashier may give alone, e.g. `10`.
 * @returns `true` if the discount is larger than the allowed percentage.
 *
 * @example
 * needsManagerApproval(1_000, 10_000, 10); // false (exactly 10%)
 * needsManagerApproval(1_001, 10_000, 10); // true
 */
export function needsManagerApproval(
  discountMinor: number,
  baseMinor: number,
  maxPercentWithoutApproval: number,
): boolean {
  assertNonNegativeMinor(discountMinor, 'discountMinor');
  assertNonNegativeMinor(baseMinor, 'baseMinor');
  const limit = percentToThousandths(maxPercentWithoutApproval);
  // Compare discount / base > limit / 100% without dividing (avoids rounding).
  return discountMinor * ONE_HUNDRED_PERCENT > baseMinor * limit;
}
