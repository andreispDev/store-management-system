import type { StaffAccess } from '@sms/shared';
import { createContext, useContext } from 'react';

/** Where the person is in the sign-in process. */
export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out' }
  /** Signed in. `access` is null when they are not active, invited staff. */
  | { status: 'signed-in'; email: string | null; access: StaffAccess | null };

/** What the rest of the app can read and do about sign-in. */
export interface AuthContextValue {
  state: AuthState;
  signInWithGoogle: () => Promise<void>;
  /** Local development only (seed users). See VITE_ENABLE_DEV_LOGIN. */
  signInWithPassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Reads the sign-in state and actions.
 *
 * @throws If used outside `<AuthProvider>` (a wiring bug).
 */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth must be used inside <AuthProvider>');
  }
  return value;
}
