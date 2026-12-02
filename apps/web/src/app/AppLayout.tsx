import { NavLink, Outlet } from 'react-router';

import { useAuth } from '../features/auth/AuthContext';
import { NAV_ITEMS } from './navigation';

/**
 * The signed-in layout: top bar, main navigation and the current page.
 *
 * NavLink marks the current page with aria-current="page", which the CSS also uses for styling.
 */
export function AppLayout() {
  const { state, signOut } = useAuth();
  const access = state.status === 'signed-in' ? state.access : null;

  return (
    <div className="app-layout">
      <header className="top-bar">
        <span className="brand">Store Management System</span>
        <span className="user">{access?.fullName}</span>
        <button type="button" onClick={() => void signOut()}>
          Sign out
        </button>
      </header>

      <nav className="main-nav" aria-label="Main">
        <ul>
          {NAV_ITEMS.map((item) => (
            <li key={item.path} className={item.startsGroup ? 'group-start' : undefined}>
              <NavLink to={item.path}>{item.label}</NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
