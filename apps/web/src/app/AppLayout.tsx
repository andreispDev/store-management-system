import { NavLink, Outlet } from 'react-router';

import { Brand } from '../components/Brand';
import { Icon } from '../components/Icon';
import { ThemeToggle } from '../components/ThemeToggle';
import { useAuth } from '../features/auth/AuthContext';
import { NAV_ITEMS } from './navigation';
import { NavDrawer } from './NavDrawer';

/** The menu links, shared by the desktop sidebar and the phone drawer. */
function NavLinks() {
  return (
    <ul className="nav-list">
      {NAV_ITEMS.map((item) => (
        <li key={item.path} className={item.startsGroup ? 'group-start' : undefined}>
          <NavLink to={item.path}>
            <Icon name={item.icon} />
            {item.label}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}

/** "Rosa Owner" → "RO". */
function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join('');
}

/** Who's signed in, the theme switch and Sign out. */
function AccountFooter() {
  const { state, signOut } = useAuth();
  const access = state.status === 'signed-in' ? state.access : null;
  return (
    <div className="account">
      {access && (
        <div className="account-user">
          <span className="avatar" aria-hidden="true">
            {initials(access.fullName)}
          </span>
          <span className="account-text">
            <span className="account-name">{access.fullName}</span>
            <span className="account-email">{access.email}</span>
          </span>
        </div>
      )}
      <ThemeToggle withLabel />
      <button type="button" className="ghost" onClick={() => void signOut()}>
        <Icon name="signOut" />
        Sign out
      </button>
    </div>
  );
}

/**
 * The signed-in layout. Wide screens: a quiet sidebar with the menu, and the page.
 * Narrow screens: a top bar with a menu button that opens the menu as a drawer.
 *
 * NavLink marks the current page with aria-current="page", which the CSS also uses.
 */
export function AppLayout() {
  return (
    <div className="app-layout">
      <header className="top-bar">
        <NavDrawer>
          <NavLinks />
          <AccountFooter />
        </NavDrawer>
        <Brand />
        <span className="top-bar-spacer" />
        <ThemeToggle />
      </header>

      <aside className="sidebar">
        <Brand />
        <nav aria-label="Main">
          <NavLinks />
        </nav>
        <AccountFooter />
      </aside>

      <main className="page">
        <Outlet />
      </main>
    </div>
  );
}
