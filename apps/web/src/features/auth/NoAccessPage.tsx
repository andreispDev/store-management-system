import { Navigate } from 'react-router';

import { useAuth } from './AuthContext';

/**
 * Shown to people who signed in with Google but can't use the Admin Web:
 * never invited, deactivated, or cashier-only (cashiers use the POS app).
 *
 * The message is the same in every case on purpose, so it doesn't reveal
 * whether an email address belongs to the business.
 */
export function NoAccessPage() {
  const { state, signOut } = useAuth();

  if (state.status === 'signed-out') {
    return <Navigate to="/sign-in" replace />;
  }

  return (
    <main className="centered-page">
      <h1>You don't have access</h1>
      {state.status === 'signed-in' && state.email && (
        <p>
          You're signed in as <strong>{state.email}</strong>.
        </p>
      )}
      <p>
        Ask your store owner to invite this email address. If you're a cashier, use the POS app
        instead.
      </p>
      <button type="button" onClick={() => void signOut()}>
        Sign out
      </button>
    </main>
  );
}
