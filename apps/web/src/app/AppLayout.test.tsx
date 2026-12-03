import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { FakeAuth, ownerAccess, signedIn } from '../test/fakeAuth';
import { AppLayout } from './AppLayout';

afterEach(cleanup);

/**
 * Renders the layout for the Owner and returns the desktop sidebar.
 * (The same menu also lives in the phone drawer, a closed <dialog>.)
 */
function renderSidebar(path = '/home') {
  render(
    <FakeAuth state={signedIn(ownerAccess)}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="*" element={<AppLayout />} />
        </Routes>
      </MemoryRouter>
    </FakeAuth>,
  );
  return within(screen.getByRole('complementary'));
}

describe('AppLayout', () => {
  it('shows the Owner every section of the small-store sitemap', () => {
    const sidebar = renderSidebar();
    const labels = within(sidebar.getByRole('navigation', { name: 'Main' }))
      .getAllByRole('link')
      .map((link) => link.textContent);
    expect(labels).toEqual([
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

  it("shows the Owner's name and Sign out", () => {
    const sidebar = renderSidebar();
    expect(sidebar.getByText('Test Owner')).toBeTruthy();
    expect(sidebar.getByRole('button', { name: 'Sign out' })).toBeTruthy();
  });

  it('marks the current page for assistive technology', () => {
    const sidebar = renderSidebar('/products');
    expect(sidebar.getByRole('link', { name: 'Products' }).getAttribute('aria-current')).toBe(
      'page',
    );
    expect(sidebar.getByRole('link', { name: 'Sales' }).getAttribute('aria-current')).toBeNull();
  });

  it('has a menu button for narrow screens that controls the drawer', () => {
    renderSidebar();
    const menu = screen.getByRole('button', { name: 'Menu' });
    expect(menu.getAttribute('aria-controls')).toBe('nav-drawer');
    expect(menu.getAttribute('aria-expanded')).toBe('false');
  });
});
