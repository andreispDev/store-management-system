/**
 * Splitting an amount fairly across several parts.
 */
import { InvalidAmountError } from './errors';
import { assertNonNegativeMinor } from './money';

/**
 * Splits a total into parts proportional to the given weights, so the parts
 * always add up to **exactly** the total.
 *
 * Used to spread a whole-sale discount across the sale's lines, so each line's
 * tax is calculated on what the customer really paid for it.
 *
 * Method: give each part its rounded-down share, then hand out the leftover
 * minor units one by one to the parts with the largest remainders
 * (ties go to the earlier part).
 *
 * @param totalMinor - The amount to split, in minor units.
 * @param weights - One non-negative whole number per part, e.g. each line's amount.
 * @returns One amount per weight, in the same order, adding up to `totalMinor`.
 * @throws {InvalidAmountError} If there is something to split but every weight is zero.
 *
 * @example
 * allocateProportionally(100, [1, 1, 1]); // [34, 33, 33]
 * allocateProportionally(10, [1, 2]);     // [3, 7]
 */
export function allocateProportionally(totalMinor: number, weights: readonly number[]): number[] {
  assertNonNegativeMinor(totalMinor, 'totalMinor');
  weights.forEach((weight, index) => assertNonNegativeMinor(weight, `weights[${index}]`));

  const weightSum = weights.reduce((sum, weight) => sum + weight, 0);
  if (weightSum === 0) {
    if (totalMinor === 0) return weights.map(() => 0);
    throw new InvalidAmountError('Cannot split a non-zero amount when every weight is zero');
  }

  // BigInt keeps total × weight exact even for very large amounts.
  const total = BigInt(totalMinor);
  const sum = BigInt(weightSum);
  const shares = weights.map((weight, index) => {
    const exact = total * BigInt(weight);
    return { index, amount: Number(exact / sum), remainder: exact % sum };
  });

  let leftover = totalMinor - shares.reduce((acc, share) => acc + share.amount, 0);
  const byLargestRemainder = [...shares].sort((a, b) =>
    a.remainder === b.remainder ? a.index - b.index : a.remainder > b.remainder ? -1 : 1,
  );
  for (const share of byLargestRemainder) {
    if (leftover === 0) break;
    share.amount += 1;
    leftover -= 1;
  }

  return shares.map((share) => share.amount);
}
