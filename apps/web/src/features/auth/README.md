# Auth feature

Sign-in, "who am I and what can I access", and route guards for the Admin Web.

| File                | Purpose                                                                             |
| ------------------- | ----------------------------------------------------------------------------------- |
| `AuthContext.ts`    | `AuthState` type and the `useAuth()` hook                                           |
| `AuthProvider.tsx`  | Follows the Supabase session, loads access with the `my_access()` database function |
| `accessSchema.ts`   | Checks the shape of `my_access()` before the app trusts it                          |
| `RequireAccess.tsx` | Route guard: loading, signed out, no access, or missing permission                  |
| `SignInPage.tsx`    | "Continue with Google", plus a local-only email form for seed users                 |
| `NoAccessPage.tsx`  | Shown to uninvited, deactivated or cashier-only accounts                            |

**Reads:** `auth` session, `my_access()` (see `supabase/migrations/*_access_foundation.sql`).
**Writes:** nothing. Sign-in and sign-out go through Supabase Auth.

Permissions (who may see what) come from `hasPermission` and `canUseAdminWeb` in `@sms/shared`. They only decide what to **show**. The database enforces the real rules with row-level security.
