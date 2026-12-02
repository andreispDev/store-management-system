import { cleanup, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { accessWith, FakeAuth, signedIn } from '../test/fakeAuth';
import { AppLayout } from './AppLayout';

afterEach(cleanup);

/** Renders the layout for a person and returns the navigation link labels. */
function navLabelsFor(access: Parameters<typeof signedIn>[0], path = '/dashboard') {
  render(
    <FakeAuth state={signedIn(access)}>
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

describe('AppLayout navigation', () => {
  it('shows the Owner every section', () => {
    expect(navLabelsFor(accessWith([], true))).toEqual([
      'Dashboard',
      'Sales',
      'Products',
      'Inventory',
      'Purchasing',
      'Customers',
      'Reports',
      'Staff',
      'Branches',
      'Devices',
      'Audit log',
      'Settings',
    ]);
  });

  it('hides Branches and Settings from managers', () => {
    const labels = navLabelsFor(accessWith([['B01', 'manager']]));
    expect(labels).toContain('Staff');
    expect(labels).not.toContain('Branches');
    expect(labels).not.toContain('Settings');
  });

  it('shows inventory clerks only stock-related sections', () => {
    expect(navLabelsFor(accessWith([['B01', 'inventory_clerk']]))).toEqual([
      'Products',
      'Inventory',
      'Purchasing',
      'Reports',
    ]);
  });

  it('marks the current page for assistive technology', () => {
    navLabelsFor(accessWith([], true), '/products');
    const current = screen.getByRole('link', { name: 'Products' });
    expect(current.getAttribute('aria-current')).toBe('page');
    expect(screen.getByRole('link', { name: 'Sales' }).getAttribute('aria-current')).toBeNull();
  });
});
