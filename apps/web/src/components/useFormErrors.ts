import { useEffect, useState } from 'react';

/**
 * Field errors that follow Modern Web Guidance (forms):
 *
 * - a field is checked when the person leaves it, never while they type;
 * - its error clears as soon as the value is fixed;
 * - a new error is read out once, half a second later, through a polite live region
 *   (render `announcement` inside `aria-live="polite"`).
 *
 * The page decides what's an error; this hook only tracks when to show it.
 *
 * @param labels - Field labels, used in the spoken error ("Price: Enter …").
 */
export function useFormErrors<F extends string>(labels: Record<F, string>) {
  const [errors, setErrors] = useState<Partial<Record<F, string>>>({});
  const [edited, setEdited] = useState<ReadonlySet<F>>(new Set());
  const [announcement, setAnnouncement] = useState('');
  // A new object each time, so the same text can be announced again.
  const [pending, setPending] = useState<{ text: string } | null>(null);

  useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => setAnnouncement(`Error: ${pending.text}`), 500);
    return () => clearTimeout(timer);
  }, [pending]);

  return {
    errors,
    announcement,

    /** Call on every change, with the field's error for its new value (or null). */
    changed(field: F, error: string | null) {
      setEdited((prev) => (prev.has(field) ? prev : new Set(prev).add(field)));
      if (errors[field] && !error) setErrors((prev) => ({ ...prev, [field]: undefined }));
    },

    /** Call when the field loses focus, with its current error (or null). */
    left(field: F, error: string | null) {
      if (!edited.has(field)) return;
      setErrors((prev) => ({ ...prev, [field]: error ?? undefined }));
      if (error && error !== errors[field]) {
        setAnnouncement('');
        setPending({ text: `${labels[field]}: ${error}` });
      }
    },

    /** Shows every error at once, e.g. after pressing Save. */
    showAll(all: Partial<Record<F, string>>) {
      setErrors(all);
    },

    /** Forgets errors and edits, e.g. after a successful save. */
    reset() {
      setErrors({});
      setEdited(new Set());
    },
  };
}

/**
 * Moves focus to the first field in `order` that has an error.
 * Screen readers then read that field together with its error.
 */
export function focusFirstError<F extends string>(
  form: HTMLFormElement | null,
  order: readonly F[],
  errors: Partial<Record<F, string>>,
): void {
  const first = order.find((field) => errors[field]);
  if (first) form?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
}
