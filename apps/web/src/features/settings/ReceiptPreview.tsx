import { calculateTax, formatPeso, thousandthsToPercent } from '@sms/shared';

import { parsePercent, type SettingsFormValues } from './settingsSchema';

/** Price of the sample item in the preview: ₱100.00. */
const SAMPLE_PRICE_MINOR = 10_000;

/**
 * A live preview of the softcopy receipt, built from the values being edited.
 *
 * Uses a sample ₱100.00 item so the tax line shows what customers will see.
 * The tax line only appears when the tax rate is above 0%.
 */
export function ReceiptPreview({ values }: { values: SettingsFormValues }) {
  const taxThousandths = parsePercent(values.taxRate);
  const taxPercent = taxThousandths === null ? 0 : thousandthsToPercent(taxThousandths);
  const tax = calculateTax(SAMPLE_PRICE_MINOR, taxPercent, true);

  return (
    <figure className="receipt-preview">
      <figcaption>Receipt preview</figcaption>
      <div className="receipt">
        <p className="receipt-store">{values.name.trim() || 'Store name'}</p>
        {values.address.trim() && <p>{values.address.trim()}</p>}
        {values.contact.trim() && <p>{values.contact.trim()}</p>}
        {values.tin.trim() && <p>TIN: {values.tin.trim()}</p>}
        <hr />
        <p>Receipt: P1-000123</p>
        <hr />
        <p className="receipt-line">
          <span>Sample item</span>
          <span>{formatPeso(SAMPLE_PRICE_MINOR)}</span>
        </p>
        {tax.taxMinor > 0 && (
          <p className="receipt-line">
            <span>
              {values.taxLabel.trim() || 'Tax'} {taxPercent}% (included)
            </span>
            <span>{formatPeso(tax.taxMinor)}</span>
          </p>
        )}
        <p className="receipt-line receipt-total">
          <span>TOTAL</span>
          <span>{formatPeso(tax.grossMinor)}</span>
        </p>
        <hr />
        {values.receiptFooter.trim() && <p>{values.receiptFooter.trim()}</p>}
        <p>This is not an official receipt.</p>
      </div>
    </figure>
  );
}
