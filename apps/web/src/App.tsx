import { createBrowserRouter, RouterProvider } from 'react-router';

import { routes } from './app/routes';
import { AuthProvider } from './features/auth/AuthProvider';

const router = createBrowserRouter(routes);

/** Root of the Admin Web: sign-in state around the router. */
export function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
