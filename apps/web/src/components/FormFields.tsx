import { useId } from 'react';

import { Icon } from './Icon';

/** Hint above the field and error below it, linked to the field only while shown. */
function describedBy(id: string, hint?: string, error?: string): string | undefined {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
}

function Hint({ id, text }: { id: string; text?: string }) {
  return text ? (
    <span id={`${id}-hint`} className="hint">
      {text}
    </span>
  ) : null;
}

function FieldError({ id, error }: { id: string; error?: string }) {
  return error ? (
    <span id={`${id}-error`} className="error-msg">
      <Icon name="error" size={18} label="Error" />
      {error}
    </span>
  ) : null;
}

function Label({ id, label, required }: { id: string; label: string; required?: boolean }) {
  return (
    <label htmlFor={id}>
      {label}
      {required && <span aria-hidden="true"> *</span>}
    </label>
  );
}

export interface TextInputProps {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  hint?: string;
  required?: boolean;
  multiline?: boolean;
  type?: 'text' | 'tel';
  inputMode?: 'text' | 'numeric' | 'decimal';
  autoComplete?: string;
  maxLength?: number;
  /** Text shown before the value, e.g. "₱". Hidden from screen readers; put the unit in the label. */
  prefix?: string;
}

/**
 * A labelled text field with an optional hint above it and an error below it.
 * Follows Modern Web Guidance (forms): visible label, hint linked with
 * aria-describedby, error linked only while it's shown, aria-invalid kept in sync.
 */
export function TextInput({
  name,
  label,
  value,
  onChange,
  onBlur,
  error,
  hint,
  required,
  multiline,
  type = 'text',
  inputMode,
  autoComplete = 'off',
  maxLength,
  prefix,
}: TextInputProps) {
  const id = useId();
  const shared = {
    id,
    name,
    value,
    required,
    maxLength,
    autoComplete,
    'aria-invalid': Boolean(error),
    'aria-describedby': describedBy(id, hint, error),
    onBlur,
  };

  return (
    <div className="field">
      <Label id={id} label={label} required={required} />
      <Hint id={id} text={hint} />
      {multiline ? (
        <textarea {...shared} rows={2} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <div className={prefix ? 'input-with-prefix' : undefined}>
          {prefix && <span aria-hidden="true">{prefix}</span>}
          <input
            {...shared}
            type={type}
            inputMode={inputMode}
            enterKeyHint="done"
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      )}
      <FieldError id={id} error={error} />
    </div>
  );
}

export interface SelectInputProps {
  name: string;
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  hint?: string;
  required?: boolean;
  error?: string;
}

/** A labelled native select, with an error linked the same way as TextInput. */
export function SelectInput({
  name,
  label,
  value,
  options,
  onChange,
  hint,
  required,
  error,
}: SelectInputProps) {
  const id = useId();
  return (
    <div className="field">
      <Label id={id} label={label} required={required} />
      <Hint id={id} text={hint} />
      <select
        id={id}
        name={name}
        value={value}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, hint, error)}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FieldError id={id} error={error} />
    </div>
  );
}

/** A checkbox with its label right after it. */
export function Checkbox({
  name,
  label,
  checked,
  onChange,
  hint,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  hint?: string;
}) {
  const id = useId();
  return (
    <div className="checkbox-field">
      <input
        id={id}
        name={name}
        type="checkbox"
        checked={checked}
        aria-describedby={describedBy(id, hint)}
        onChange={(event) => onChange(event.target.checked)}
      />
      <label htmlFor={id}>{label}</label>
      <Hint id={id} text={hint} />
    </div>
  );
}
