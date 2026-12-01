/**
 * Cash change for the customer.
 */
import { InsufficientPaymentError } from './errors';
import { assertNonNegativeMinor } from './money';

/**
 * Calculates the change to give back to the customer.
 *
 * @param totalMinor - Sale total in minor units.
 * @param tenderedMinor - Cash handed over by the customer, in minor units.
 * @returns The change in minor units. Never negative.
 * @throws {InsufficientPaymentError} If the customer paid less than the total.
 *
 * @example
 * calculateChangeDue(44_000, 50_000); // 6_000 (60.00)
 */
export function calculateChangeDue(totalMinor: number, tenderedMinor: number): number {
  assertNonNegativeMinor(totalMinor, 'totalMinor');
  assertNonNegativeMinor(tenderedMinor, 'tenderedMinor');
  if (tenderedMinor < totalMinor) {
    throw new InsufficientPaymentError(totalMinor, tenderedMinor);
  }
  return tenderedMinor - totalMinor;
}
