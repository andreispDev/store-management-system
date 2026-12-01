/**
 * Tax calculation for one amount at one tax rate.
 *
 * Two pricing styles are supported (set in Business settings):
 * - **Tax-inclusive** prices (common for retail, e.g. VAT): the shelf price already
 *   contains the tax, so we work out how much of it is tax.
 * - **Tax-exclusive** prices: tax is added on top of the price.
 */
import {
  assertNonNegativeMinor,
  divideAndRound,
  ONE_HUNDRED_PERCENT,
  percentToThousandths,
} from './money';

/** The three parts of a taxed amount, all in minor units. */
export interface TaxBreakdown {
  /** Amount before tax. */
  netMinor: number;
  /** Tax portion. */
  taxMinor: number;
  /** Amount the customer pays: net + tax. */
  grossMinor: number;
}

/**
 * Splits an amount into net, tax and gross.
 *
 * @param amountMinor - The price in minor units. Includes tax when `pricesIncludeTax` is true.
 * @param ratePercent - Tax rate, e.g. `12` for 12%.
 * @param pricesIncludeTax - Whether `amountMinor` already contains the tax.
 * @returns Net, tax and gross amounts. Always `net + tax = gross`.
 *
 * @example
 * calculateTax(11_200, 12, true);  // { netMinor: 10_000, taxMinor: 1_200, grossMinor: 11_200 }
 * calculateTax(10_000, 12, false); // { netMinor: 10_000, taxMinor: 1_200, grossMinor: 11_200 }
 */
export function calculateTax(
  amountMinor: number,
  ratePercent: number,
  pricesIncludeTax: boolean,
): TaxBreakdown {
  assertNonNegativeMinor(amountMinor, 'amountMinor');
  const rate = percentToThousandths(ratePercent);

  if (pricesIncludeTax) {
    // tax = gross × rate / (100% + rate)
    const taxMinor = divideAndRound(amountMinor * rate, ONE_HUNDRED_PERCENT + rate);
    return { netMinor: amountMinor - taxMinor, taxMinor, grossMinor: amountMinor };
  }

  // tax = net × rate / 100%
  const taxMinor = divideAndRound(amountMinor * rate, ONE_HUNDRED_PERCENT);
  return { netMinor: amountMinor, taxMinor, grossMinor: amountMinor + taxMinor };
}
