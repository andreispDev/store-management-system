import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';

import { FakeAuth, ownerAccess, signedIn } from '../../test/fakeAuth';
import type { AuthState } from './AuthContext';
import { RequireAccess } from './RequireAccess';

afterEach(cleanup);

/** Renders a guarded page and the pages the guard can redirect to. */
function renderGuardedPage(state: AuthState) {
  render(
    <FakeAuth state={state}>
      <MemoryRouter initialEntries={['/settings']}>
        <Routes>
          <Route
            path="/settings"
            element={
              <RequireAccess>
                <h1>Settings page</h1>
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
    renderGuardedPage({ status: 'loading' });
    expect(screen.getByRole('status').textContent).toBe('Loading…');
  });

  it('sends signed-out visitors to the sign-in page', () => {
    renderGuardedPage({ status: 'signed-out' });
    expect(screen.getByRole('heading').textContent).toBe('Sign-in page');
  });

  it("sends a login that isn't the Owner to the No access page", () => {
    renderGuardedPage(signedIn(null));
    expect(screen.getByRole('heading').textContent).toBe('No access page');
  });

  it('shows the page to the Owner', () => {
    renderGuardedPage(signedIn(ownerAccess));
    expect(screen.getByRole('heading').textContent).toBe('Settings page');
  });
});
