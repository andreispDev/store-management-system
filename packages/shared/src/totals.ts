/**
 * Sale totals: the one calculation every sale goes through.
 *
 * The POS uses it to show the cart, the Admin Web uses it in previews, and the
 * database's `record_sale()` repeats the same steps to double-check uploaded sales.
 * If you change a rule here, change it there too (see docs/03-DATABASE.md).
 *
 * Steps, per line:
 * 1. **Base** = unit price × quantity (rounded to a minor unit).
 * 2. **Line discount** is taken off the base.
 * 3. The **sale discount** is shared across lines in proportion to what is left.
 * 4. **Tax** is calculated on what the customer actually pays for the line.
 */
import { allocateProportionally } from './allocate';
import { calculateDiscount, type Discount } from './discount';
import { InvalidQuantityError } from './errors';
import { assertNonNegativeMinor, divideAndRound } from './money';
import { calculateTax } from './tax';

/** Quantities are stored with 3 decimal places (e.g. 1.250 kg). */
const QUANTITY_SCALE = 1_000;

/** One line in the cart. */
export interface SaleLineInput {
  /** Price of one unit in minor units (tax-inclusive if the business uses inclusive prices). */
  unitPriceMinor: number;
  /** How many units. Can have up to 3 decimals for weighed items, e.g. `1.25`. */
  quantity: number;
  /** The product's tax rate, e.g. `12` for 12%. */
  taxRatePercent: number;
  /** Optional discount on this line only. */
  discount?: Discount;
}

/** Everything needed to total a sale. */
export interface SaleTotalsInput {
  lines: readonly SaleLineInput[];
  /** Optional discount on the whole sale. */
  saleDiscount?: Discount;
  /** From Business settings: whether prices already include tax. */
  pricesIncludeTax: boolean;
}

/** The result for one line, all in minor units. */
export interface SaleLineTotals {
  /** Unit price × quantity, before any discount. */
  baseMinor: number;
  /** Discount given on this line. */
  lineDiscountMinor: number;
  /** This line's share of the whole-sale discount. */
  saleDiscountShareMinor: number;
  /** Tax on this line. */
  taxMinor: number;
  /** What the customer pays for this line. */
  totalMinor: number;
}

/** The result for the whole sale, all in minor units. */
export interface SaleTotals {
  /** One entry per input line, in the same order. */
  lines: SaleLineTotals[];
  /** Sum of line bases, before discounts. */
  subtotalMinor: number;
  /** All discounts: line discounts plus the sale discount. */
  discountMinor: number;
  /** All tax. Already inside the total when prices include tax. */
  taxMinor: number;
  /** What the customer pays. */
  totalMinor: number;
}

/**
 * Converts a quantity to thousandths, e.g. `1.25` → `1_250`.
 *
 * @throws {InvalidQuantityError} If the quantity is not positive or has more than 3 decimals.
 */
export function quantityToThousandths(quantity: number): number {
  if (!Number.isFinite(quantity) || quantity <= 0) {
    throw new InvalidQuantityError(`Quantity must be greater than zero (got ${quantity})`);
  }
  const thousandths = Math.round(quantity * QUANTITY_SCALE);
  if (Math.abs(thousandths - quantity * QUANTITY_SCALE) > 1e-6) {
    throw new InvalidQuantityError(`Quantity can have at most 3 decimal places (got ${quantity})`);
  }
  return thousandths;
}

/**
 * Calculates every number shown on the cart and the receipt.
 *
 * @example
 * calculateSaleTotals({
 *   pricesIncludeTax: true,
 *   lines: [{ unitPriceMinor: 6_500, quantity: 2, taxRatePercent: 12 }],
 * });
 * // → subtotal 13_000, tax 1_393 (included), total 13_000
 */
export function calculateSaleTotals(input: SaleTotalsInput): SaleTotals {
  // Steps 1 and 2: base and line discount.
  const afterLineDiscount = input.lines.map((line, index) => {
    assertNonNegativeMinor(line.unitPriceMinor, `lines[${index}].unitPriceMinor`);
    const baseMinor = divideAndRound(
      line.unitPriceMinor * quantityToThousandths(line.quantity),
      QUANTITY_SCALE,
    );
    const lineDiscountMinor = calculateDiscount(baseMinor, line.discount);
    return { line, baseMinor, lineDiscountMinor, amountMinor: baseMinor - lineDiscountMinor };
  });

  // Step 3: share the sale discount across lines.
  const amountsBeforeSaleDiscount = afterLineDiscount.map((entry) => entry.amountMinor);
  const amountBeforeSaleDiscount = amountsBeforeSaleDiscount.reduce((sum, a) => sum + a, 0);
  const saleDiscountMinor = calculateDiscount(amountBeforeSaleDiscount, input.saleDiscount);
  const saleDiscountShares = allocateProportionally(saleDiscountMinor, amountsBeforeSaleDiscount);

  // Step 4: tax on what the customer pays for each line.
  const lines = afterLineDiscount.map((entry, index): SaleLineTotals => {
    // allocateProportionally returns exactly one share per line, so this always exists.
    const saleDiscountShareMinor = saleDiscountShares[index]!;
    const payableMinor = entry.amountMinor - saleDiscountShareMinor;
    const tax = calculateTax(payableMinor, entry.line.taxRatePercent, input.pricesIncludeTax);
    return {
      baseMinor: entry.baseMinor,
      lineDiscountMinor: entry.lineDiscountMinor,
      saleDiscountShareMinor,
      taxMinor: tax.taxMinor,
      totalMinor: tax.grossMinor,
    };
  });

  const sum = (pick: (line: SaleLineTotals) => number) =>
    lines.reduce((total, line) => total + pick(line), 0);

  return {
    lines,
    subtotalMinor: sum((line) => line.baseMinor),
    discountMinor: sum((line) => line.lineDiscountMinor + line.saleDiscountShareMinor),
    taxMinor: sum((line) => line.taxMinor),
    totalMinor: sum((line) => line.totalMinor),
  };
}
