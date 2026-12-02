import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';

import { useAuth } from './AuthContext';

/**
 * Route guard for every signed-in page:
 *
 * - still loading → a short "Loading…" message
 * - signed out → the sign-in page (remembering where they were going)
 * - signed in, but not the store's Owner → the "No access" page
 * - the Owner → the page
 *
 * This only hides pages. The database still enforces every rule.
 */
export function RequireAccess({ children }: { children: ReactNode }) {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === 'loading') {
    return <p role="status">Loading…</p>;
  }
  if (state.status === 'signed-out') {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  }
  if (!state.access) {
    return <Navigate to="/no-access" replace />;
  }
  return children;
}
