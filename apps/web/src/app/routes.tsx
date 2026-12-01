import type { RouteObject } from 'react-router';

import { NoAccessPage } from '../features/auth/NoAccessPage';
import { RequireAccess } from '../features/auth/RequireAccess';
import { SignInPage } from '../features/auth/SignInPage';
import { AppLayout } from './AppLayout';
import { HomeRedirect } from './HomeRedirect';
import { NAV_ITEMS } from './navigation';
import { PlaceholderPage } from './PlaceholderPage';

/**
 * Every route in the Admin Web.
 *
 * Signed-in pages sit under one guarded layout. Each page has its own guard too,
 * so typing a URL for a page your role doesn't include shows "You can't open this page".
 */
export const routes: RouteObject[] = [
  { path: '/sign-in', element: <SignInPage /> },
  { path: '/no-access', element: <NoAccessPage /> },
  {
    path: '/',
    element: (
      <RequireAccess>
        <AppLayout />
      </RequireAccess>
    ),
    children: [
      { index: true, element: <HomeRedirect /> },
      ...NAV_ITEMS.map((item) => ({
        path: item.path,
        element: (
          <RequireAccess permissions={item.permissions}>
            <PlaceholderPage item={item} />
          </RequireAccess>
        ),
      })),
      {
        path: '*',
        element: (
          <section>
            <h1>Page not found</h1>
          </section>
        ),
      },
    ],
  },
];
