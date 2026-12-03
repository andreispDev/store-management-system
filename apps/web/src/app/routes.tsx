import { Navigate, type RouteObject } from 'react-router';

import { NoAccessPage } from '../features/auth/NoAccessPage';
import { RequireAccess } from '../features/auth/RequireAccess';
import { SignInPage } from '../features/auth/SignInPage';
import { CategoriesPage } from '../features/products/CategoriesPage';
import { ProductFormPage } from '../features/products/ProductFormPage';
import { ProductsPage } from '../features/products/ProductsPage';
import { SettingsPage } from '../features/settings/SettingsPage';
import { AppLayout } from './AppLayout';
import { NAV_ITEMS } from './navigation';
import { PlaceholderPage } from './PlaceholderPage';

/**
 * Every route in the web app.
 *
 * Signed-in pages sit under one guarded layout: only the store's Owner gets past it.
 */
/** Menu pages that are built; the rest show a placeholder until their epic lands. */
const BUILT_PAGES = new Set(['/settings', '/products']);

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
      { path: '/products', element: <ProductsPage /> },
      { path: '/products/new', element: <ProductFormPage /> },
      { path: '/products/categories', element: <CategoriesPage /> },
      { path: '/products/:id', element: <ProductFormPage /> },
      ...NAV_ITEMS.filter((item) => !BUILT_PAGES.has(item.path)).map((item) => ({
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
