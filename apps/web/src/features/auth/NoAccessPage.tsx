import { Navigate } from 'react-router';

import { Brand } from '../../components/Brand';
import { Icon } from '../../components/Icon';
import { ThemeToggle } from '../../components/ThemeToggle';
import { useAuth } from './AuthContext';

/**
 * Shown to anyone who signed in with Google but isn't the store's Owner.
 *
 * It doesn't say which email the Owner uses, so the page never reveals it.
 */
export function NoAccessPage() {
  const { state, signOut } = useAuth();

  if (state.status === 'signed-out') {
    return <Navigate to="/sign-in" replace />;
  }
  if (state.status === 'signed-in' && state.access) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="auth-page">
      <header className="auth-top">
        <Brand />
        <ThemeToggle />
      </header>
      <main className="auth-card">
        <h1>You don't have access</h1>
        {state.status === 'signed-in' && state.email && (
          <p>
            You're signed in as <strong>{state.email}</strong>.
          </p>
        )}
        <p>
          Only the store owner's Google account can open this app. Sign out and try that account.
        </p>
        <button type="button" onClick={() => void signOut()}>
          <Icon name="signOut" />
          Sign out
        </button>
      </main>
    </div>
  );
}
