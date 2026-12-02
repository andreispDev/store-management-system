# Auth feature

Sign-in, "is this the store's Owner?", and the route guard for the web app. The Owner is the only user (see docs/02-ARCHITECTURE.md section 4).

| File                | Purpose                                                                            |
| ------------------- | ---------------------------------------------------------------------------------- |
| `AuthContext.ts`    | `AuthState` and `OwnerAccess` types and the `useAuth()` hook                       |
| `AuthProvider.tsx`  | Follows the Supabase session, asks the `my_access()` database function who this is |
| `accessSchema.ts`   | Checks the shape of `my_access()` before the app trusts it                         |
| `RequireAccess.tsx` | Route guard: loading, signed out, not the Owner, or the page                       |
| `SignInPage.tsx`    | "Continue with Google", plus a local-only email form for seed users                |
| `NoAccessPage.tsx`  | Shown to any login that isn't the Owner's                                          |

**Reads:** `auth` session, `my_access()` (see `supabase/migrations/*_owner_only.sql`).
**Writes:** nothing. Sign-in and sign-out go through Supabase Auth.

The guard only decides what to **show**. The database enforces the real rule with row-level security (`app.is_store_owner()`).
