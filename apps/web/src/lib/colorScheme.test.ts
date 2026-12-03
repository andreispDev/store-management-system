import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/** A fake device theme for matchMedia. */
function fakeDevice(scheme: 'light' | 'dark') {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('dark') && scheme === 'dark',
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
}

function meta(): string | undefined {
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')?.content;
}

/** Each test loads a fresh copy, since the module keeps the stored choice in memory. */
async function load() {
  vi.resetModules();
  return import('./colorScheme');
}

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = '<meta name="color-scheme" content="light dark">';
});
afterEach(() => vi.unstubAllGlobals());

describe('color scheme', () => {
  it('follows the device until the user picks a theme', async () => {
    fakeDevice('light');
    const { setSchemePreference } = await load();
    setSchemePreference('dark');
    expect(localStorage.getItem('color-scheme')).toBe('dark');
    expect(meta()).toBe('dark');

    setSchemePreference('system');
    expect(localStorage.getItem('color-scheme')).toBeNull();
    expect(meta()).toBe('light dark');
  });

  it('toggles to the opposite of what is shown, and back to following the device', async () => {
    fakeDevice('light');
    const { toggleScheme } = await load();
    toggleScheme(); // light on screen → dark, which differs from the device: store it
    expect(localStorage.getItem('color-scheme')).toBe('dark');
    toggleScheme(); // dark → light, which matches the device: forget the choice
    expect(localStorage.getItem('color-scheme')).toBeNull();
    expect(meta()).toBe('light dark');
  });

  it('on a dark device, toggling stores light', async () => {
    fakeDevice('dark');
    const { toggleScheme } = await load();
    toggleScheme();
    expect(localStorage.getItem('color-scheme')).toBe('light');
    expect(meta()).toBe('light');
  });

  it('still applies the theme when storage is blocked', async () => {
    fakeDevice('light');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const { setSchemePreference } = await load();
    setSchemePreference('dark');
    expect(meta()).toBe('dark');
    vi.restoreAllMocks();
  });
});
