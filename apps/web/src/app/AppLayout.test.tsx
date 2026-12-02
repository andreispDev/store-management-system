import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { FakeAuth, ownerAccess, signedIn } from '../test/fakeAuth';
import { AppLayout } from './AppLayout';

afterEach(cleanup);

/** Renders the layout for the Owner and returns the navigation link labels. */
function renderLayout(path = '/home') {
  render(
    <FakeAuth state={signedIn(ownerAccess)}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="*" element={<AppLayout />} />
        </Routes>
      </MemoryRouter>
    </FakeAuth>,
  );
  const nav = screen.getByRole('navigation', { name: 'Main' });
  return within(nav)
    .getAllByRole('link')
    .map((link) => link.textContent);
}

describe('AppLayout', () => {
  it('shows the Owner every section of the small-store sitemap', () => {
    expect(renderLayout()).toEqual([
      'Home',
      'Sell',
      'Sales',
      'Products',
      'Stock',
      'Utang',
      'Reports',
      'History',
      'Settings',
    ]);
  });

  it("shows the Owner's name in the top bar", () => {
    renderLayout();
    expect(screen.getByText('Test Owner')).toBeTruthy();
  });

  it('marks the current page for assistive technology', () => {
    renderLayout('/products');
    const current = screen.getByRole('link', { name: 'Products' });
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Sales' }).getAttribute('aria-current')).toBeNull();
  });
});
