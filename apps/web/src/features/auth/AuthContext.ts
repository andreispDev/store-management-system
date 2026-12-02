import { createContext, useContext } from 'react';

/** The signed-in Owner, as returned by the database function `my_access()`. */
export interface OwnerAccess {
  fullName: string;
  email: string;
}

/** Where the person is in the sign-in process. */
export type AuthState =
  | { status: 'loading' }
  | { status: 'signed-out' }
  /** Signed in. `access` is null when this login isn't the store's Owner. */
  | { status: 'signed-in'; email: string | null; access: OwnerAccess | null };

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
