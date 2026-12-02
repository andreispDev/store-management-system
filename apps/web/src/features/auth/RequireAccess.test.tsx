import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { accessWith, FakeAuth, signedIn } from '../../test/fakeAuth';
import type { AuthState } from './AuthContext';
import { RequireAccess } from './RequireAccess';

afterEach(cleanup);

/** Renders a guarded "Staff" page and the pages the guard can redirect to. */
function renderGuardedStaffPage(state: AuthState) {
  render(
    <FakeAuth state={state}>
      <MemoryRouter initialEntries={['/staff']}>
        <Routes>
          <Route
            path="/staff"
            element={
              <RequireAccess permissions={['staff.manage']}>
                <h1>Staff page</h1>
              </RequireAccess>
            }
          />
          <Route path="/sign-in" element={<h1>Sign-in page</h1>} />
          <Route path="/no-access" element={<h1>No access page</h1>} />
        </Routes>
      </MemoryRouter>
    </FakeAuth>,
  );
}

describe('RequireAccess', () => {
  it('shows a loading message while sign-in is being checked', () => {
    renderGuardedStaffPage({ status: 'loading' });
    expect(screen.getByRole('status').textContent).toBe('Loading…');
  });

  it('sends signed-out visitors to the sign-in page', () => {
    renderGuardedStaffPage({ status: 'signed-out' });
    expect(screen.getByRole('heading').textContent).toBe('Sign-in page');
  });

  it('sends people who were never invited to the No access page', () => {
    renderGuardedStaffPage(signedIn(null));
    expect(screen.getByRole('heading').textContent).toBe('No access page');
  });

  it('sends cashier-only staff to the No access page', () => {
    renderGuardedStaffPage(signedIn(accessWith([['B01', 'cashier']])));
    expect(screen.getByRole('heading').textContent).toBe('No access page');
  });

  it('tells an inventory clerk they cannot open the Staff page', () => {
    renderGuardedStaffPage(signedIn(accessWith([['B01', 'inventory_clerk']])));
    expect(screen.getByRole('heading').textContent).toBe("You can't open this page");
  });

  it('shows the page to a manager', () => {
    renderGuardedStaffPage(signedIn(accessWith([['B01', 'manager']])));
    expect(screen.getByRole('heading').textContent).toBe('Staff page');
  });
});
