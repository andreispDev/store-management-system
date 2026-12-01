/**
 * Errors thrown by the shared business logic.
 *
 * Each error has its own class so callers can react to it specifically,
 * e.g. `if (error instanceof InsufficientPaymentError) showPayMoreMessage()`.
 */

/** An amount is not a whole number of minor units (e.g. `19.5` cents), or is out of range. */
export class InvalidAmountError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidAmountError';
  }
}

/** A percentage (tax rate or discount) is outside 0–100 or has more than 3 decimal places. */
export class InvalidRateError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidRateError';
  }
}

/** A quantity is zero, negative, or has more than 3 decimal places. */
export class InvalidQuantityError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidQuantityError';
  }
}

/** The customer handed over less money than the sale total. */
export class InsufficientPaymentError extends Error {
  /** Sale total in minor units. */
  readonly totalMinor: number;
  /** Amount the customer paid, in minor units. */
  readonly tenderedMinor: number;

  constructor(totalMinor: number, tenderedMinor: number) {
    super(`Payment of ${tenderedMinor} is less than the total of ${totalMinor}`);
    this.name = 'InsufficientPaymentError';
    this.totalMinor = totalMinor;
    this.tenderedMinor = tenderedMinor;
  }
}
