/**
 * Money helpers.
 *
 * All money in this system is stored as an integer number of **minor units**
 * (cents, centavos…), e.g. 19.99 is stored as `1999`. Integers never suffer from
 * floating-point rounding errors, so totals always add up exactly.
 *
 * Percentages (tax rates, discounts) are converted to **thousandths of a percent**
 * (12% → 12_000, 7.5% → 7_500) so they can be applied with integer maths too.
 */
import { InvalidAmountError, InvalidRateError } from './errors';

/** Number of thousandths in one percent. 1% = 1_000. */
export const THOUSANDTHS_PER_PERCENT = 1_000;

/** 100% expressed in thousandths of a percent. */
export const ONE_HUNDRED_PERCENT = 100 * THOUSANDTHS_PER_PERCENT;

/**
 * Checks that a value is a whole number of minor units.
 *
 * @param value - The amount to check.
 * @param name - Name used in the error message, e.g. `"unitPriceMinor"`.
 * @throws {InvalidAmountError} If the value is not a safe integer.
 */
export function assertMinor(value: number, name = 'amount'): void {
  if (!Number.isSafeInteger(value)) {
    throw new InvalidAmountError(`${name} must be a whole number of minor units (got ${value})`);
  }
}

/**
 * Checks that a value is a whole, non-negative number of minor units.
 *
 * @throws {InvalidAmountError} If the value is negative or not a safe integer.
 */
export function assertNonNegativeMinor(value: number, name = 'amount'): void {
  assertMinor(value, name);
  if (value < 0) {
    throw new InvalidAmountError(`${name} must not be negative (got ${value})`);
  }
}

/**
 * Divides two integers and rounds the result **half away from zero**
 * (2.5 → 3, -2.5 → -3), using exact integer maths.
 *
 * This is the single rounding rule used everywhere (tax, discounts, quantities),
 * so the web app, the POS app and the database always agree.
 *
 * @param numerator - Any safe integer.
 * @param denominator - A positive safe integer.
 * @returns The rounded quotient.
 * @throws {InvalidAmountError} If either value is not a safe integer, or the denominator is not positive.
 *
 * @example
 * divideAndRound(5, 2);  // 3
 * divideAndRound(4, 3);  // 1
 */
export function divideAndRound(numerator: number, denominator: number): number {
  if (!Number.isSafeInteger(numerator)) {
    throw new InvalidAmountError(`Amount is too large to calculate safely (got ${numerator})`);
  }
  if (!Number.isSafeInteger(denominator) || denominator <= 0) {
    throw new InvalidAmountError(
      `Denominator must be a positive whole number (got ${denominator})`,
    );
  }

  const sign = numerator < 0 ? -1 : 1;
  const absolute = Math.abs(numerator);
  const remainder = absolute % denominator;
  const quotient = (absolute - remainder) / denominator; // Exact: absolute - remainder divides evenly.
  const roundsUp = remainder * 2 >= denominator;

  return sign * (roundsUp ? quotient + 1 : quotient);
}

/**
 * Converts a percentage to thousandths of a percent.
 *
 * @param percent - A value from 0 to 100 with at most 3 decimal places, e.g. `12` or `7.5`.
 * @returns The percentage in thousandths, e.g. `12` → `12_000`.
 * @throws {InvalidRateError} If the value is out of range or too precise.
 *
 * @example
 * percentToThousandths(7.5); // 7_500
 */
export function percentToThousandths(percent: number): number {
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    throw new InvalidRateError(`Percentage must be between 0 and 100 (got ${percent})`);
  }
  const thousandths = Math.round(percent * THOUSANDTHS_PER_PERCENT);
  // Allow tiny floating-point noise (12.345 * 1000 = 12344.999…), reject real extra digits.
  if (Math.abs(thousandths - percent * THOUSANDTHS_PER_PERCENT) > 1e-6) {
    throw new InvalidRateError(`Percentage can have at most 3 decimal places (got ${percent})`);
  }
  return thousandths;
}

/** Options for {@link formatMoney}. */
export interface FormatMoneyOptions {
  /** ISO 4217 currency code, e.g. `"PHP"` or `"USD"`. */
  currency: string;
  /** BCP 47 locale, e.g. `"en-PH"`. Defaults to the device's locale. */
  locale?: string;
  /** Digits after the decimal point for this currency. Defaults to 2. */
  minorUnits?: number;
}

/**
 * Formats an amount of minor units for display.
 *
 * Only use this for showing money to people. Never parse the result back.
 *
 * @example
 * formatMoney(1999, { currency: 'USD', locale: 'en-US' }); // "$19.99"
 */
export function formatMoney(amountMinor: number, options: FormatMoneyOptions): string {
  assertMinor(amountMinor, 'amountMinor');
  const minorUnits = options.minorUnits ?? 2;
  const formatter = new Intl.NumberFormat(options.locale, {
    style: 'currency',
    currency: options.currency,
    minimumFractionDigits: minorUnits,
    maximumFractionDigits: minorUnits,
  });
  return formatter.format(amountMinor / 10 ** minorUnits);
}

/**
 * Parses money typed by a person (e.g. in a price field or the cash keypad)
 * into minor units, without any floating-point maths.
 *
 * Accepts digits with an optional decimal point and thousands commas:
 * `"19.99"`, `"1,234.5"`, `".5"`, `"20"`. Negative amounts are not accepted.
 *
 * @param input - Text the person typed.
 * @param minorUnits - Digits after the decimal point for this currency. Defaults to 2.
 * @returns The amount in minor units, or `null` if the text is not a valid amount.
 *
 * @example
 * parseMoneyInput('19.99'); // 1999
 * parseMoneyInput('19.999'); // null (too many decimals)
 */
export function parseMoneyInput(input: string, minorUnits = 2): number | null {
  const cleaned = input.replace(/[\s,]/g, '');
  if (!/^\d*(\.\d*)?$/.test(cleaned)) return null;

  const dotIndex = cleaned.indexOf('.');
  const wholePart = dotIndex === -1 ? cleaned : cleaned.slice(0, dotIndex);
  const fractionPart = dotIndex === -1 ? '' : cleaned.slice(dotIndex + 1);
  if (wholePart === '' && fractionPart === '') return null;
  if (fractionPart.length > minorUnits) return null;

  const digits = wholePart + fractionPart.padEnd(minorUnits, '0');
  const amount = Number(digits);
  return Number.isSafeInteger(amount) ? amount : null;
}
