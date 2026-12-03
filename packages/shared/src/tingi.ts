/**
 * Tingi: selling a pack whole or by the piece (one stick, one sachet).
 *
 * Stock is always counted in the product's base unit (sticks, sachets…).
 * A pack is `packSize` base units, often sold cheaper than `packSize` pieces.
 */
import { InvalidQuantityError } from './errors';
import { assertNonNegativeMinor } from './money';

/** The smallest unit a product is sold in. Matches the database enum `product_unit`. */
export type ProductUnit = 'piece' | 'sachet' | 'stick' | 'bottle' | 'can' | 'kg' | 'g' | 'l' | 'ml';

/** Every base unit, in the order the product form lists them. */
export const PRODUCT_UNITS: readonly ProductUnit[] = [
  'piece',
  'sachet',
  'stick',
  'bottle',
  'can',
  'kg',
  'g',
  'l',
  'ml',
];

/** Whether a line is sold by the base unit or as a whole pack. */
export type SoldAs = 'base' | 'pack';

/** A product's pack, when it's sold as tingi. */
export interface Pack {
  /** What the pack is called, e.g. "pack", "strip", "box". */
  name: string;
  /** Base units in one pack, e.g. 20 sticks. At least 2. */
  size: number;
  /** Price of a whole pack, in centavos. */
  priceMinor: number;
}

/** What the tingi helpers need to know about a product. */
export interface TingiProduct {
  baseUnit: ProductUnit;
  /** Price of one base unit, in centavos. */
  priceMinor: number;
  pack: Pack | null;
}

function assertPackSize(size: number): void {
  if (!Number.isSafeInteger(size) || size < 2) {
    throw new InvalidQuantityError(`Pack size must be a whole number of at least 2 (got ${size})`);
  }
}

/**
 * Converts a quantity sold into base units, for stock.
 *
 * @throws {InvalidQuantityError} If selling by pack and the product has no pack.
 *
 * @example
 * toBaseQuantity(2, 'pack', cigarettes); // 40 (2 packs of 20 sticks)
 * toBaseQuantity(3, 'base', cigarettes); // 3 sticks
 */
export function toBaseQuantity(quantity: number, soldAs: SoldAs, product: TingiProduct): number {
  if (soldAs === 'base') return quantity;
  if (!product.pack) {
    throw new InvalidQuantityError('This product is not sold by the pack');
  }
  assertPackSize(product.pack.size);
  return quantity * product.pack.size;
}

/**
 * The price of one unit as sold: one piece, or one whole pack.
 *
 * @throws {InvalidQuantityError} If selling by pack and the product has no pack.
 */
export function unitPriceFor(soldAs: SoldAs, product: TingiProduct): number {
  if (soldAs === 'base') return product.priceMinor;
  if (!product.pack) {
    throw new InvalidQuantityError('This product is not sold by the pack');
  }
  return product.pack.priceMinor;
}

/**
 * How much cheaper a whole pack is than buying its pieces one by one.
 *
 * @returns Centavos saved per pack; 0 or less means the pack isn't cheaper.
 *
 * @example
 * packSavingsMinor({ priceMinor: 1000, pack: { size: 20, priceMinor: 18_000 } }); // 2_000
 */
export function packSavingsMinor(
  product: Pick<TingiProduct, 'priceMinor'> & { pack: Pack },
): number {
  assertPackSize(product.pack.size);
  assertNonNegativeMinor(product.pack.priceMinor, 'pack.priceMinor');
  return product.priceMinor * product.pack.size - product.pack.priceMinor;
}

const PLURAL_UNITS: Partial<Record<ProductUnit, string>> = {
  piece: 'pieces',
  sachet: 'sachets',
  stick: 'sticks',
  bottle: 'bottles',
  can: 'cans',
};

const MEASURE_UNITS = new Set(['kg', 'g', 'l', 'ml']);

/**
 * The plural of a unit or pack name, for labels like "Sticks per pack".
 * Weight and volume units stay as they are.
 *
 * @example
 * pluralizeUnit('stick'); // "sticks"
 * pluralizeUnit('box');   // "boxes"
 * pluralizeUnit('kg');    // "kg"
 */
export function pluralizeUnit(unit: string): string {
  if (MEASURE_UNITS.has(unit)) return unit;
  // Pack names ("pack", "strip", "box") aren't product units: add "es" after s/x/ch, else "s".
  return PLURAL_UNITS[unit as ProductUnit] ?? (/(s|x|ch)$/.test(unit) ? `${unit}es` : `${unit}s`);
}

/** "1 stick", "3 sticks", "1.5 kg". */
export function formatUnits(quantity: number, unit: string): string {
  return `${quantity} ${quantity === 1 ? unit : pluralizeUnit(unit)}`;
}

/**
 * Describes a stock count in packs and pieces, e.g. for the low-stock list.
 *
 * @example
 * describeStock(43, cigarettes); // "2 packs + 3 sticks"
 * describeStock(20, cigarettes); // "1 pack"
 * describeStock(7, cola);        // "7 bottles"
 */
export function describeStock(baseQuantity: number, product: TingiProduct): string {
  if (!product.pack || baseQuantity < product.pack.size || !Number.isInteger(baseQuantity)) {
    return formatUnits(baseQuantity, product.baseUnit);
  }
  assertPackSize(product.pack.size);
  const packs = Math.floor(baseQuantity / product.pack.size);
  const rest = baseQuantity % product.pack.size;
  const packText = formatUnits(packs, product.pack.name);
  return rest === 0 ? packText : `${packText} + ${formatUnits(rest, product.baseUnit)}`;
}
