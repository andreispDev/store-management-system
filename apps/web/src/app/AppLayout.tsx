import { useEffect, useRef } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';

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
          {/* viewTransition: the page cross-fades when the browser supports View Transitions. */}
          <NavLink to={item.path} viewTransition>
            {({ isActive }) => (
              <>
                <Icon name={isActive ? item.iconActive : item.icon} />
                {item.label}
              </>
            )}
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
 * After moving to another page, puts keyboard and screen-reader focus on the new page's
 * heading (or the main area while it loads), so people know where they are. Page changes
 * cross-fade with View Transitions, which don't move focus themselves (Modern Web Guidance).
 * Skipped on the first load, where focus should start at the top as usual.
 */
function useFocusPageOnNavigate() {
  const { pathname } = useLocation();
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const frame = requestAnimationFrame(() => {
      const main = document.getElementById('main');
      const heading = main?.querySelector<HTMLElement>('h1');
      const target = heading ?? main;
      if (!target) return;
      if (heading && !heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
}

/**
 * The signed-in layout. Wide screens: a quiet sidebar with the menu, and the page.
 * Narrow screens: a top bar with a menu button that opens the menu as a drawer.
 *
 * NavLink marks the current page with aria-current="page", which the CSS also uses.
 */
export function AppLayout() {
  useFocusPageOnNavigate();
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

      <main className="page" id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
