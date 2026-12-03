import { useEffect, useRef, useState, type FormEvent } from 'react';

import { Checkbox, TextInput } from '../../components/FormFields';
import { SectionTitle } from '../../components/CategoryTile';
import { Icon } from '../../components/Icon';
import { focusFirstError, useFormErrors } from '../../components/useFormErrors';
import { AppearanceSettings } from './AppearanceSettings';
import { ReceiptPreview } from './ReceiptPreview';
import { loadStoreSettings, saveStoreSettings } from './settingsApi';
import {
  MAX_LENGTH,
  TEXT_FIELDS,
  toFormValues,
  validateField,
  validateSettings,
  type SettingsFormValues,
  type TextField,
} from './settingsSchema';

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready' };
type SaveMessage = { kind: 'saved' | 'failed'; text: string } | null;

/** Field labels, also used when announcing an error. */
const LABELS: Record<TextField, string> = {
  name: 'Store name',
  address: 'Address',
  contact: 'Contact number',
  tin: 'TIN',
  taxRate: 'Tax rate',
  taxLabel: 'Tax name on receipts',
  scPwdRate: 'Senior and PWD discount',
  receiptFooter: 'Receipt footer',
  defaultReorderLevel: 'Default low-stock level',
};

/**
 * Settings → store details, tax, Senior/PWD discount, payment options and receipt.
 *
 * Validation follows Modern Web Guidance (forms) through `useFormErrors`:
 * a field is checked when the Owner leaves it, its error clears as soon as it's fixed,
 * and Save moves focus to the first field that needs fixing.
 */
export function SettingsPage() {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [values, setValues] = useState<SettingsFormValues | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<SaveMessage>(null);
  const formErrors = useFormErrors(LABELS);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let cancelled = false;
    loadStoreSettings().then(
      (settings) => {
        if (cancelled) return;
        setValues(toFormValues(settings));
        setLoad({ status: 'ready' });
      },
      (error: unknown) => {
        if (cancelled) return;
        console.error('Could not load settings', error);
        setLoad({ status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  if (load.status === 'loading' || (load.status === 'ready' && !values)) {
    return <p role="status">Loading settings…</p>;
  }
  if (load.status === 'error' || !values) {
    return (
      <section aria-labelledby="settings-title">
        <h1 id="settings-title">Settings</h1>
        <p role="alert">
          Couldn't load the settings. Check your internet connection and reload the page.
        </p>
      </section>
    );
  }

  function change<K extends keyof SettingsFormValues>(field: K, value: SettingsFormValues[K]) {
    const next = { ...values!, [field]: value };
    setValues(next);
    setMessage(null);
    if (isTextField(field)) formErrors.changed(field, validateField(field, next));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateSettings(values!);
    if (!result.ok) {
      formErrors.showAll(result.errors);
      setMessage(null);
      focusFirstError(formRef.current, TEXT_FIELDS, result.errors);
      return;
    }
    formErrors.reset();
    setSaving(true);
    try {
      const saved = await saveStoreSettings(result.update);
      setValues(toFormValues(saved));
      setMessage({ kind: 'saved', text: 'Settings saved' });
    } catch (error) {
      console.error('Could not save settings', error);
      setMessage({
        kind: 'failed',
        text: "Couldn't save the settings. Check your internet connection and try again.",
      });
    } finally {
      setSaving(false);
    }
  }

  const field = (name: TextField) => ({
    name,
    value: values[name],
    error: formErrors.errors[name],
    maxLength: name in MAX_LENGTH ? MAX_LENGTH[name as keyof typeof MAX_LENGTH] : undefined,
    onChange: (value: string) => change(name, value),
    onBlur: () => formErrors.left(name, validateField(name, values)),
  });

  return (
    <section aria-labelledby="settings-title" className="settings">
      <h1 id="settings-title">Settings</h1>

      <div className="settings-layout">
        <form
          ref={formRef}
          className="settings-form"
          aria-labelledby="settings-title"
          noValidate
          onSubmit={(event) => void handleSubmit(event)}
        >
          <fieldset>
            <legend>
              <SectionTitle icon="sectionStore" color="orange">
                Store details
              </SectionTitle>
            </legend>
            <TextInput {...field('name')} label="Store name" required autoComplete="organization" />
            <TextInput
              {...field('address')}
              label="Address"
              multiline
              autoComplete="street-address"
            />
            <TextInput
              {...field('contact')}
              label="Contact number"
              type="tel"
              autoComplete="tel"
              hint="Shown on receipts, for example 0917 000 0000."
            />
            <TextInput
              {...field('tin')}
              label="TIN"
              inputMode="numeric"
              hint="Optional. Shown on receipts when filled in."
            />
          </fieldset>

          <fieldset>
            <legend>
              <SectionTitle icon="sectionTax" color="amber">
                Tax
              </SectionTitle>
            </legend>
            <TextInput
              {...field('taxRate')}
              label="Tax rate (%)"
              inputMode="decimal"
              required
              hint="Prices already include tax. Use 0 if the store isn't VAT-registered, or 12 for 12% VAT. Applies to new sales only."
            />
            <TextInput
              {...field('taxLabel')}
              label="Tax name on receipts"
              required
              hint="For example VAT."
            />
          </fieldset>

          <fieldset>
            <legend>
              <SectionTitle icon="sectionDiscount" color="pink">
                Senior Citizen and PWD discount
              </SectionTitle>
            </legend>
            <TextInput
              {...field('scPwdRate')}
              label="Discount (%)"
              inputMode="decimal"
              required
              hint="Check the rate that applies to the goods you sell."
            />
            <Checkbox
              name="scPwdVatExempt"
              label="Remove VAT before applying the discount"
              checked={values.scPwdVatExempt}
              onChange={(checked) => change('scPwdVatExempt', checked)}
            />
          </fieldset>

          <fieldset>
            <legend>
              <SectionTitle icon="sectionPayment" color="green">
                Payment options at checkout
              </SectionTitle>
            </legend>
            <p className="hint">Cash is always available.</p>
            <Checkbox
              name="gcashEnabled"
              label="GCash"
              checked={values.gcashEnabled}
              onChange={(checked) => change('gcashEnabled', checked)}
            />
            <Checkbox
              name="mayaEnabled"
              label="Maya"
              checked={values.mayaEnabled}
              onChange={(checked) => change('mayaEnabled', checked)}
            />
            <Checkbox
              name="utangEnabled"
              label="Utang (pay later)"
              checked={values.utangEnabled}
              onChange={(checked) => change('utangEnabled', checked)}
            />
          </fieldset>

          <fieldset>
            <legend>
              <SectionTitle icon="sectionReceipt" color="sky">
                Receipt and stock
              </SectionTitle>
            </legend>
            <TextInput
              {...field('receiptFooter')}
              label="Receipt footer"
              hint="A short note at the bottom of every receipt, for example Salamat po!"
            />
            <TextInput
              {...field('defaultReorderLevel')}
              label="Default low-stock level"
              inputMode="numeric"
              required
              hint="A product shows on the low-stock list at or below this many pieces, unless it has its own level."
            />
          </fieldset>

          <div className="form-actions">
            <button type="submit" className="primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            <p role="status" className="status-line save-ok">
              {message?.kind === 'saved' && (
                <>
                  <Icon name="success" size={18} />
                  {message.text}
                </>
              )}
            </p>
            {message?.kind === 'failed' && (
              <p role="alert" className="status-line save-failed">
                <Icon name="error" size={18} label="Error" />
                {message.text}
              </p>
            )}
          </div>
        </form>

        <div className="settings-aside">
          <AppearanceSettings />
          <ReceiptPreview values={values} />
        </div>
      </div>

      <div aria-live="polite" className="visually-hidden">
        {formErrors.announcement}
      </div>
    </section>
  );
}

function isTextField(field: keyof SettingsFormValues): field is TextField {
  return (TEXT_FIELDS as readonly string[]).includes(field);
}
