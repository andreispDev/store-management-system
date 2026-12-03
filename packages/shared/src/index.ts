/**
 * @sms/shared: business rules used by both the web app and the phone app.
 *
 * Keep this package free of UI and network code so it runs anywhere
 * (browser, React Native, Node.js, tests).
 */
export { allocateProportionally } from './allocate';
export { calculateChangeDue } from './change';
export { calculateDiscount, type Discount } from './discount';
export {
  InsufficientPaymentError,
  InvalidAmountError,
  InvalidQuantityError,
  InvalidRateError,
} from './errors';
export {
  assertMinor,
  assertNonNegativeMinor,
  divideAndRound,
  formatMoney,
  ONE_HUNDRED_PERCENT,
  parseMoneyInput,
  percentToThousandths,
  THOUSANDTHS_PER_PERCENT,
  type FormatMoneyOptions,
} from './money';
export {
  formatPeso,
  STORE_CURRENCY,
  STORE_LOCALE,
  STORE_TIME_ZONE,
  thousandthsToPercent,
} from './store';
export { calculateTax, type TaxBreakdown } from './tax';
export {
  describeStock,
  formatUnits,
  packSavingsMinor,
  pluralizeUnit,
  PRODUCT_UNITS,
  toBaseQuantity,
  unitPriceFor,
  type Pack,
  type ProductUnit,
  type SoldAs,
  type TingiProduct,
} from './tingi';
export {
  calculateSaleTotals,
  quantityToThousandths,
  type SaleLineInput,
  type SaleLineTotals,
  type SaleTotals,
  type SaleTotalsInput,
} from './totals';
