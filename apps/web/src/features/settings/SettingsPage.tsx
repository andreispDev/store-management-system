import { useEffect, useId, useRef, useState, type FormEvent } from 'react';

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

type Errors = Partial<Record<TextField, string>>;
type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready' };
type SaveMessage = { kind: 'saved' | 'failed'; text: string } | null;

/**
 * Settings → store details, tax, Senior/PWD discount, payment options and receipt.
 *
 * Validation follows docs/07-CODING-STANDARDS.md and Modern Web Guidance (forms):
 * a field is checked when the Owner leaves it, its error clears as soon as it's fixed,
 * and Save moves focus to the first field that needs fixing.
 */
export function SettingsPage() {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [values, setValues] = useState<SettingsFormValues | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [edited, setEdited] = useState<Set<TextField>>(new Set());
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<SaveMessage>(null);
  const [announcement, setAnnouncement] = useState('');
  // A new object each time, so the same error text can be announced again.
  const [pendingAnnouncement, setPendingAnnouncement] = useState<{ text: string } | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Put an error into the live region half a second after the field is left.
  useEffect(() => {
    if (!pendingAnnouncement) return;
    const timer = setTimeout(() => setAnnouncement(`Error: ${pendingAnnouncement.text}`), 500);
    return () => clearTimeout(timer);
  }, [pendingAnnouncement]);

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

  /** Updates a value. Clears that field's error as soon as the new value is fine. */
  function change<K extends keyof SettingsFormValues>(field: K, value: SettingsFormValues[K]) {
    const next = { ...values!, [field]: value };
    setValues(next);
    setMessage(null);
    if (isTextField(field)) {
      setEdited((prev) => new Set(prev).add(field));
      if (errors[field] && !validateField(field, next)) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    }
  }

  /** Checks a field the Owner has edited, when they leave it. */
  function leave(field: TextField) {
    if (!edited.has(field)) return;
    const error = validateField(field, values!);
    setErrors((prev) => ({ ...prev, [field]: error ?? undefined }));
    if (error && error !== errors[field]) announce(`${LABELS[field]}: ${error}`);
  }

  /** Reads an error out once, a moment later, so it doesn't talk over the next field. */
  function announce(text: string) {
    setAnnouncement('');
    setPendingAnnouncement({ text });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateSettings(values!);
    if (!result.ok) {
      setErrors(result.errors);
      setMessage(null);
      const first = TEXT_FIELDS.find((field) => result.errors[field]);
      if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const saved = await saveStoreSettings(result.update);
      setValues(toFormValues(saved));
      setEdited(new Set());
      setMessage({ kind: 'saved', text: 'Settings saved.' });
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
    error: errors[name],
    onChange: (value: string) => change(name, value),
    onBlur: () => leave(name),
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
            <legend>Store details</legend>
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
            <legend>Tax</legend>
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
            <legend>Senior Citizen and PWD discount</legend>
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
            <legend>Payment options at checkout</legend>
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
            <legend>Receipt and stock</legend>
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
            <p role="status" className={message?.kind === 'failed' ? 'save-failed' : 'save-ok'}>
              {message?.kind === 'saved' ? message.text : ''}
            </p>
            {message?.kind === 'failed' && (
              <p role="alert" className="save-failed">
                {message.text}
              </p>
            )}
          </div>
        </form>

        <ReceiptPreview values={values} />
      </div>

      <div aria-live="polite" className="visually-hidden">
        {announcement}
      </div>
    </section>
  );
}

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

function isTextField(field: keyof SettingsFormValues): field is TextField {
  return (TEXT_FIELDS as readonly string[]).includes(field);
}

interface TextInputProps {
  name: TextField;
  label: string;
  value: string;
  error: string | undefined;
  onChange: (value: string) => void;
  onBlur: () => void;
  hint?: string;
  required?: boolean;
  multiline?: boolean;
  type?: 'text' | 'tel';
  inputMode?: 'text' | 'numeric' | 'decimal';
  autoComplete?: string;
}

/**
 * A labelled text field with an optional hint above it and an error below it.
 * The error is linked with aria-describedby only while it's shown.
 */
function TextInput({
  name,
  label,
  value,
  error,
  onChange,
  onBlur,
  hint,
  required,
  multiline,
  type = 'text',
  inputMode,
  autoComplete = 'off',
}: TextInputProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;
  const maxLength = name in MAX_LENGTH ? MAX_LENGTH[name as keyof typeof MAX_LENGTH] : undefined;

  const shared = {
    id,
    name,
    value,
    required,
    maxLength,
    autoComplete,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy,
    onBlur,
  };

  return (
    <div className="field">
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {hint && (
        <span id={hintId} className="hint">
          {hint}
        </span>
      )}
      {multiline ? (
        <textarea {...shared} rows={2} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input
          {...shared}
          type={type}
          inputMode={inputMode}
          enterKeyHint="done"
          onChange={(event) => onChange(event.target.value)}
        />
      )}
      {error && (
        <span id={errorId} className="error-msg">
          <span role="img" aria-label="Error">
            ⚠
          </span>{' '}
          {error}
        </span>
      )}
    </div>
  );
}

/** A checkbox with its label right after it. */
function Checkbox({
  name,
  label,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="checkbox-field">
      <input
        id={id}
        name={name}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}
