import { formatMoney } from '@sms/shared';

/**
 * Placeholder home page for the Admin Web.
 *
 * Proves the app can import shared business logic from `@sms/shared`.
 * Replaced by the real layout and routes in epic E2 (sign-in) and E11 (dashboard).
 */
export function App() {
  return (
    <main>
      <h1>Store Management System</h1>
      <p>Admin Web is set up. Sign-in and the dashboard come next.</p>
      <p>Shared maths check: {formatMoney(44_000, { currency: 'PHP', locale: 'en-PH' })}</p>
    </main>
  );
}
