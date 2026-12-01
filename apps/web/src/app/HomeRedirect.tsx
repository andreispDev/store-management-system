import { Navigate } from 'react-router';

import { useAuth } from '../features/auth/AuthContext';
import { visibleNavItems } from './navigation';

/**
 * Sends "/" to the first page the person may see
 * (the Dashboard for owners and managers, Products for inventory clerks).
 */
export function HomeRedirect() {
  const { state } = useAuth();
  const access = state.status === 'signed-in' ? state.access : null;
  const first = visibleNavItems(access)[0];
  return <Navigate to={first ? first.path : '/no-access'} replace />;
}
