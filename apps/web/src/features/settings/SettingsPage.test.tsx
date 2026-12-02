import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { loadStoreSettings, saveStoreSettings } from './settingsApi';
import type { StoreSettings } from './settingsSchema';
import { SettingsPage } from './SettingsPage';

vi.mock('./settingsApi', () => ({
  loadStoreSettings: vi.fn(),
  saveStoreSettings: vi.fn(),
}));

const stored: StoreSettings = {
  name: 'Tindahan ni Aling Rosa',
  address: 'Purok 4',
  contact: null,
  tin: null,
  tax_rate_thousandths: 0,
  tax_label: 'VAT',
  sc_pwd_discount_thousandths: 20_000,
  sc_pwd_vat_exempt: true,
  gcash_enabled: true,
  maya_enabled: true,
  utang_enabled: true,
  receipt_footer: 'Salamat po!',
  default_reorder_level: 5,
};

beforeEach(() => {
  vi.mocked(loadStoreSettings).mockResolvedValue(stored);
  vi.mocked(saveStoreSettings).mockImplementation((update) => Promise.resolve(update));
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

async function renderPage() {
  render(<SettingsPage />);
  return screen.findByRole('textbox', { name: /Store name/ });
}

describe('SettingsPage', () => {
  it('loads the saved settings into the form', async () => {
    const name = await renderPage();
    expect((name as HTMLInputElement).value).toBe('Tindahan ni Aling Rosa');
    expect((screen.getByRole('textbox', { name: /Tax rate/ }) as HTMLInputElement).value).toBe('0');
    expect((screen.getByRole('checkbox', { name: 'GCash' }) as HTMLInputElement).checked).toBe(
      true,
    );
  });

  it('shows a message when the settings cannot be loaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(loadStoreSettings).mockRejectedValue(new Error('offline'));
    render(<SettingsPage />);
    expect((await screen.findByRole('alert')).textContent).toMatch("Couldn't load the settings");
  });

  it('saves a new tax rate and confirms it', async () => {
    await renderPage();
    fireEvent.change(screen.getByRole('textbox', { name: /Tax rate/ }), {
      target: { value: '12' },
    });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Maya' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Settings saved.')).toBeTruthy();
    expect(saveStoreSettings).toHaveBeenCalledWith({
      ...stored,
      tax_rate_thousandths: 12_000,
      maya_enabled: false,
    });
  });

  it('shows the tax line on the receipt preview only when tax is above 0%', async () => {
    await renderPage();
    expect(screen.queryByText(/VAT 0% \(included\)/)).toBeNull();
    fireEvent.change(screen.getByRole('textbox', { name: /Tax rate/ }), {
      target: { value: '12' },
    });
    expect(screen.getByText('VAT 12% (included)')).toBeTruthy();
    expect(screen.getByText('₱10.71')).toBeTruthy();
  });

  it('checks a field when the Owner leaves it and clears the error once fixed', async () => {
    await renderPage();
    const tax = screen.getByRole('textbox', { name: /Tax rate/ });

    fireEvent.change(tax, { target: { value: '150' } });
    expect(tax.getAttribute('aria-invalid')).toBe('false'); // not while typing
    fireEvent.blur(tax);
    expect(tax.getAttribute('aria-invalid')).toBe('true');
    const errorId = tax.getAttribute('aria-describedby')!.split(' ').at(-1)!;
    expect(document.getElementById(errorId)?.textContent).toMatch(
      'Enter a percentage from 0 to 100',
    );

    fireEvent.change(tax, { target: { value: '12' } });
    expect(tax.getAttribute('aria-invalid')).toBe('false');
  });

  it('does not save invalid settings and moves focus to the first problem', async () => {
    const name = await renderPage();
    fireEvent.change(name, { target: { value: '' } });
    fireEvent.change(screen.getByRole('textbox', { name: /Tax rate/ }), {
      target: { value: 'abc' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(saveStoreSettings).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(name);
    expect(name.getAttribute('aria-invalid')).toBe('true');
  });

  it('tells the Owner when saving fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(saveStoreSettings).mockRejectedValue(new Error('offline'));
    await renderPage();
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect((await screen.findByRole('alert')).textContent).toMatch("Couldn't save the settings");
  });
});
