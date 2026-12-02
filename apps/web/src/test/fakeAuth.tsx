import type { StaffAccess, StaffRole } from '@sms/shared';
import type { ReactNode } from 'react';

import { AuthContext, type AuthState } from '../features/auth/AuthContext';

/** Builds a signed-in person's access with the given branch roles. */
export function accessWith(
  roles: [branchCode: string, role: StaffRole][],
  isOwner = false,
): StaffAccess {
  return {
    staffId: 'staff-1',
    fullName: 'Test Person',
    email: 'test@example.test',
    isOwner,
    roles: roles.map(([branchCode, role]) => ({
      branchId: `id-${branchCode}`,
      branchCode,
      branchName: `Branch ${branchCode}`,
      role,
    })),
  };
}

/** Signed-in state for tests. */
export function signedIn(access: StaffAccess | null): AuthState {
  return { status: 'signed-in', email: 'test@example.test', access };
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
