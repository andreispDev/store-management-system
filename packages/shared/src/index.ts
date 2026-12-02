/**
 * @sms/shared: business rules used by both the Admin Web and the POS app.
 *
 * Keep this package free of UI and network code so it runs anywhere
 * (browser, React Native, Node.js, tests).
 */
export { allocateProportionally } from './allocate';
export { calculateChangeDue } from './change';
export { calculateDiscount, needsManagerApproval, type Discount } from './discount';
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
  canUseAdminWeb,
  hasPermission,
  type BranchRole,
  type Permission,
  type StaffAccess,
  type StaffRole,
} from './permissions';
export { calculateTax, type TaxBreakdown } from './tax';
export {
  calculateSaleTotals,
  quantityToThousandths,
  type SaleLineInput,
  type SaleLineTotals,
  type SaleTotals,
  type SaleTotalsInput,
} from './totals';
