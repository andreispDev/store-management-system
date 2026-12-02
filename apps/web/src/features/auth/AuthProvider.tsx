import type { Session } from '@supabase/supabase-js';
import { useEffect, useMemo, useState, type ReactNode } from 'react';

import { supabase } from '../../lib/supabase';
import { parseAccess } from './accessSchema';
import {
  AuthContext,
  type AuthContextValue,
  type AuthState,
  type OwnerAccess,
} from './AuthContext';

/** The database's answer to "is this login the store's Owner?", remembered per user. */
interface AccessResult {
  userId: string;
  access: OwnerAccess | null;
}

/**
 * Keeps track of who is signed in and whether they're the store's Owner, and
 * provides sign-in and sign-out actions to the whole app.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  // undefined = still checking for a saved session.
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [accessResult, setAccessResult] = useState<AccessResult | null>(null);

  // 1. Follow the Supabase session (restored from storage, or changed by sign-in/out).
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) =>
      setSession(newSession),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  // 2. When the signed-in user changes, ask the database whether they're the Owner.
  //    Kept separate from step 1: Supabase advises against queries inside onAuthStateChange.
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    void supabase.rpc('my_access').then(({ data, error }) => {
      if (cancelled) return;
      if (error) console.error('Could not load access', error);
      setAccessResult({ userId, access: error ? null : parseAccess(data) });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  // 3. Work out the state from the session and the access answer.
  const state = useMemo<AuthState>(() => {
    if (session === undefined) return { status: 'loading' };
    if (!session) return { status: 'signed-out' };
    if (accessResult?.userId !== session.user.id) return { status: 'loading' };
    return { status: 'signed-in', email: session.user.email ?? null, access: accessResult.access };
  }, [session, accessResult]);

  const value = useMemo<AuthContextValue>(
    () => ({
      state,
      async signInWithGoogle() {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: window.location.origin },
        });
        if (error) throw error;
      },
      async signInWithPassword(email, password) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      },
      async signOut() {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      },
    }),
    [state],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
