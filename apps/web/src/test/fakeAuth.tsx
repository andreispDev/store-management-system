import type { ReactNode } from 'react';

import { AuthContext, type AuthState, type OwnerAccess } from '../features/auth/AuthContext';

/** The store's Owner, for tests. */
export const ownerAccess: OwnerAccess = { fullName: 'Test Owner', email: 'owner@example.test' };

/** Signed-in state for tests. Pass `null` for a login that isn't the Owner. */
export function signedIn(access: OwnerAccess | null): AuthState {
  return { status: 'signed-in', email: access?.email ?? 'someone@example.test', access };
}

/** Provides a fixed sign-in state to components under test, with no real Supabase calls. */
export function FakeAuth({ state, children }: { state: AuthState; children: ReactNode }) {
  const noop = () => Promise.resolve();
  return (
    <AuthContext.Provider
      value={{ state, signInWithGoogle: noop, signInWithPassword: noop, signOut: noop }}
    >
      {children}
    </AuthContext.Provider>
  );
}
