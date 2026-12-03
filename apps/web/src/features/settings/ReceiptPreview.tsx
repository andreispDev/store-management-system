import { calculateTax, formatPeso, thousandthsToPercent } from '@sms/shared';

import { Icon } from '../../components/Icon';
import { parsePercent, type SettingsFormValues } from './settingsSchema';

/** A typical small sale for the preview, in centavos. */
const SAMPLE_LINES = [
  { name: 'Coke Mismo 290ml', detail: '2 × ₱20.00', totalMinor: 4_000 },
  { name: 'Marlboro Red', detail: '1 pack × ₱180.00', totalMinor: 18_000 },
] as const;
const SAMPLE_TOTAL_MINOR = SAMPLE_LINES.reduce((sum, line) => sum + line.totalMinor, 0);

/**
 * A live preview of the softcopy receipt, built from the values being edited.
 *
 * This is the Settings page's one rich moment: thermal paper, mono ink and a torn edge
 * (styles.css). The tax line only appears when the tax rate is above 0%, and uses the
 * shared `calculateTax`, so it matches checkout.
 */
export function ReceiptPreview({ values }: { values: SettingsFormValues }) {
  const taxThousandths = parsePercent(values.taxRate);
  const taxPercent = taxThousandths === null ? 0 : thousandthsToPercent(taxThousandths);
  const tax = calculateTax(SAMPLE_TOTAL_MINOR, taxPercent, true);

  return (
    <figure className="receipt-preview">
      <figcaption>
        <Icon name="receipt" size={18} />
        Receipt preview
      </figcaption>
      <div className="receipt-paper">
        <div className="receipt">
          <p className="receipt-store">{values.name.trim() || 'Store name'}</p>
          {values.address.trim() && <p>{values.address.trim()}</p>}
          {values.contact.trim() && <p>{values.contact.trim()}</p>}
          {values.tin.trim() && <p>TIN {values.tin.trim()}</p>}
          <hr />
          <p className="receipt-line">
            <span>Receipt P1-000123</span>
            <span>14:32</span>
          </p>
          <hr />
          {SAMPLE_LINES.map((line) => (
            <div key={line.name}>
              <p className="receipt-line">
                <span>{line.name}</span>
              </p>
              <p className="receipt-line">
                <span className="receipt-note">{line.detail}</span>
                <span>{formatPeso(line.totalMinor)}</span>
              </p>
            </div>
          ))}
          <hr />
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
          <p className="receipt-note">This is not an official receipt</p>
        </div>
      </div>
    </figure>
  );
}
