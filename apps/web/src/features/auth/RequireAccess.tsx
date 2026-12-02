import { canUseAdminWeb, hasPermission, type Permission } from '@sms/shared';
import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';

import { useAuth } from './AuthContext';

interface RequireAccessProps {
  /** The page opens if the person has ANY of these. Omit for pages every Admin Web user may see. */
  permissions?: readonly Permission[];
  children: ReactNode;
}

/**
 * Route guard. Decides whether the signed-in person may see a page:
 *
 * - still loading → a short "Loading…" message
 * - signed out → the sign-in page (remembering where they were going)
 * - not invited, deactivated, or cashier-only → the "No access" page
 * - missing this page's permission → an inline "not allowed" message
 *
 * This only hides pages. The database still enforces every rule.
 */
export function RequireAccess({ permissions, children }: RequireAccessProps) {
  const { state } = useAuth();
  const location = useLocation();

  if (state.status === 'loading') {
    return <p role="status">Loading…</p>;
  }
  if (state.status === 'signed-out') {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  }
  if (!canUseAdminWeb(state.access)) {
    return <Navigate to="/no-access" replace />;
  }
  if (permissions && !permissions.some((p) => hasPermission(state.access, p))) {
    return (
      <section aria-labelledby="not-allowed-title">
        <h1 id="not-allowed-title">You can't open this page</h1>
        <p>Your role doesn't include it. Ask your store owner if you need access.</p>
      </section>
    );
  }
  return children;
}
