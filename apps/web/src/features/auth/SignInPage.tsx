import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router';

import { Brand } from '../../components/Brand';
import { ThemeToggle } from '../../components/ThemeToggle';
import { env } from '../../lib/env';
import { useAuth } from './AuthContext';

/**
 * Sign-in page. The store's Owner signs in with Google only.
 *
 * In local development (VITE_ENABLE_DEV_LOGIN=true) it also shows an email + password
 * form for the seed users in supabase/seed.sql, so the app can be tried before the
 * Google OAuth client exists. That form never appears in a production build.
 */
export function SignInPage() {
  const { state, signInWithGoogle } = useAuth();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);

  if (state.status === 'signed-in') {
    const from = (location.state as { from?: string } | null)?.from ?? '/';
    return <Navigate to={from} replace />;
  }

  async function handleGoogle() {
    setError(null);
    try {
      await signInWithGoogle();
    } catch {
      setError("Couldn't start Google sign-in. Please try again.");
    }
  }

  return (
    <div className="auth-page">
      <header className="auth-top">
        <Brand />
        <ThemeToggle />
      </header>
      <main className="auth-card">
        <h1>Sign in to your store</h1>
        <p>Use the store owner's Google account.</p>
        <button type="button" className="primary" onClick={() => void handleGoogle()}>
          Continue with Google
        </button>
        {error && (
          <p role="alert" className="error-msg">
            {error}
          </p>
        )}
        {env.enableDevLogin && <DevSignInForm />}
      </main>
    </div>
  );
}

/** Local-only email + password form for the seed users. */
function DevSignInForm() {
  const { signInWithPassword } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError(null);
    setSubmitting(true);
    try {
      await signInWithPassword(String(form.get('email')), String(form.get('password')));
    } catch {
      setError('Email or password is wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="dev-sign-in" onSubmit={(event) => void handleSubmit(event)}>
      <h2>Local development sign-in</h2>
      <p>Seed users only. See supabase/seed.sql for the logins.</p>
      <label htmlFor="email">Email</label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="username"
        spellCheck={false}
        required
      />
      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        autoComplete="current-password"
        enterKeyHint="done"
        required
      />
      <button type="submit" disabled={submitting}>
        Sign in
      </button>
      {error && (
        <p role="alert" className="error-msg">
          {error}
        </p>
      )}
    </form>
  );
}
