import { useSyncExternalStore } from 'react';

/**
 * Light / dark theme, following Modern Web Guidance (dark-mode-toggle):
 *
 * - By default the app follows the device ("system"); nothing is stored.
 * - Picking light or dark stores it in localStorage and writes it to
 *   `<meta name="color-scheme">`, which tokens.css follows.
 * - An inline script in index.html applies the stored choice before the page draws,
 *   so there's no flash of the wrong theme.
 * - It's a per-device preference, not a store setting, so it isn't saved to the database.
 */

export type Scheme = 'light' | 'dark';
export type SchemePreference = Scheme | 'system';

const STORAGE_KEY = 'color-scheme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function readStored(): Scheme | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null; // storage blocked: the theme still applies, it just isn't remembered
  }
}

function writeStored(value: Scheme | null): void {
  try {
    if (value) localStorage.setItem(STORAGE_KEY, value);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage blocked: apply for this visit only.
  }
}

/** The device's dark-mode query, or null where matchMedia isn't available (tests). */
function darkQuery(): MediaQueryList | null {
  return typeof window.matchMedia === 'function' ? window.matchMedia(DARK_QUERY) : null;
}

function systemScheme(): Scheme {
  return darkQuery()?.matches ? 'dark' : 'light';
}

/** Writes the choice to the color-scheme meta that tokens.css follows. */
function apply(stored: Scheme | null): void {
  let meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'color-scheme';
    document.head.append(meta);
  }
  meta.content = stored ?? 'light dark';
}

// --- A tiny external store, so every component sees the same value. ---

let stored: Scheme | null = typeof window === 'undefined' ? null : readStored();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const media = darkQuery();
  // Another tab changed the theme.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    stored = readStored();
    apply(stored);
    notify();
  };
  media?.addEventListener('change', notify);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    media?.removeEventListener('change', notify);
    window.removeEventListener('storage', onStorage);
  };
}

/** Sets an explicit theme, or `system` to follow the device again. */
export function setSchemePreference(preference: SchemePreference): void {
  stored = preference === 'system' ? null : preference;
  writeStored(stored);
  apply(stored);
  notify();
}

/**
 * Switches to the opposite of what's on screen. If that equals the device's theme,
 * the stored choice is removed instead, so the app follows the device again.
 */
export function toggleScheme(): void {
  const system = systemScheme();
  const target: Scheme = (stored ?? system) === 'dark' ? 'light' : 'dark';
  setSchemePreference(target === system ? 'system' : target);
}

/** The current preference, the device's theme, and what's actually shown. */
export function useColorScheme(): {
  preference: SchemePreference;
  system: Scheme;
  resolved: Scheme;
} {
  const preference = useSyncExternalStore(subscribe, () => stored ?? 'system');
  const system = useSyncExternalStore(subscribe, systemScheme);
  return { preference, system, resolved: preference === 'system' ? system : preference };
}
