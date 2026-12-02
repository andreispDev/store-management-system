import { NavLink, Outlet } from 'react-router';

import { useAuth } from '../features/auth/AuthContext';
import { visibleNavItems } from './navigation';

/**
 * The signed-in layout: top bar, main navigation and the current page.
 *
 * Only shows navigation items the person's role allows. NavLink marks the
 * current page with aria-current="page", which the CSS also uses for styling.
 */
export function AppLayout() {
  const { state, signOut } = useAuth();
  const access = state.status === 'signed-in' ? state.access : null;
  const items = visibleNavItems(access);

  return (
    <div className="app-layout">
      <header className="top-bar">
        <span className="brand">Store Management System</span>
        <span className="user">
          {access?.fullName}
          {access?.isOwner && ' (Owner)'}
        </span>
        <button type="button" onClick={() => void signOut()}>
          Sign out
        </button>
      </header>

      <nav className="main-nav" aria-label="Main">
        <ul>
          {items.map((item) => (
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
