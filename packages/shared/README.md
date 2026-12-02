# @sms/shared

Business rules used by **both** the web app and the phone app. The database's `record_sale()` repeats the same steps to double-check uploaded sales, so a rule change here must also be made there.

No UI, no network code, so it runs anywhere: browser, React Native, Node.js and tests.

## Rules everyone must know

1. **Money is an integer of minor units.** 19.99 is `1999`. Never use decimals for money.
2. **One rounding rule:** half away from zero (`divideAndRound`). Used for tax, discounts and quantities.
3. **Percentages** become thousandths of a percent internally (12% → `12_000`), so maths stays in integers.
4. **Quantities** have at most 3 decimals (1.250 kg).

## What's inside

| File          | Exports                                                                                      | Purpose                                              |
| ------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `money.ts`    | `formatMoney`, `parseMoneyInput`, `divideAndRound`, `percentToThousandths`, `assertMinor`…   | Money basics                                         |
| `tax.ts`      | `calculateTax`                                                                               | Net, tax and gross for inclusive or exclusive prices |
| `discount.ts` | `calculateDiscount`                                                                          | Percentage or fixed discounts                        |
| `allocate.ts` | `allocateProportionally`                                                                     | Split an amount fairly across lines (sale discount)  |
| `totals.ts`   | `calculateSaleTotals`, `quantityToThousandths`                                               | Every number on the cart and receipt                 |
| `store.ts`    | `formatPeso`, `thousandthsToPercent`, `STORE_CURRENCY`, `STORE_LOCALE`, `STORE_TIME_ZONE`    | Fixed store facts: pesos, en-PH, Asia/Manila         |
| `tingi.ts`    | `toBaseQuantity`, `unitPriceFor`, `packSavingsMinor`, `describeStock`, `formatUnits`         | Selling by pack or by piece; stock in base units     |
| `change.ts`   | `calculateChangeDue`                                                                         | Cash change                                          |
| `errors.ts`   | `InvalidAmountError`, `InvalidRateError`, `InvalidQuantityError`, `InsufficientPaymentError` | Specific errors to catch                             |

## Example

```ts
import { calculateSaleTotals, calculateChangeDue, formatMoney } from '@sms/shared';

const totals = calculateSaleTotals({
  pricesIncludeTax: true,
  lines: [
    { unitPriceMinor: 6_500, quantity: 2, taxRatePercent: 12 },
    { unitPriceMinor: 31_000, quantity: 1, taxRatePercent: 12 },
  ],
});
// totals.totalMinor === 44_000, totals.taxMinor === 4_714

const change = calculateChangeDue(totals.totalMinor, 50_000); // 6_000
formatMoney(change, { currency: 'PHP', locale: 'en-PH' }); // "₱60.00"
```

## Tests

```sh
pnpm --filter @sms/shared test
```

Coverage must stay at **100%**. CI fails otherwise.
