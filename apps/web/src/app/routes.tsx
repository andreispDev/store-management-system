import { Navigate, type RouteObject } from 'react-router';

import { NoAccessPage } from '../features/auth/NoAccessPage';
import { RequireAccess } from '../features/auth/RequireAccess';
import { SignInPage } from '../features/auth/SignInPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { AppLayout } from './AppLayout';
import { NAV_ITEMS } from './navigation';
import { PlaceholderPage } from './PlaceholderPage';

/**
 * Every route in the web app.
 *
 * Signed-in pages sit under one guarded layout: only the store's Owner gets past it.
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
      { index: true, element: <Navigate to="/home" replace /> },
      { path: '/settings', element: <SettingsPage /> },
      ...NAV_ITEMS.filter((item) => item.path !== '/settings').map((item) => ({
        path: item.path,
        element: <PlaceholderPage item={item} />,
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
