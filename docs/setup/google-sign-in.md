# Set up Google sign-in

Staff sign in to the Admin Web with Google. This needs a **Google OAuth client**: a free set of credentials from Google Cloud that tells Google which app is asking. You create it once and add each environment's address to it.

There are two ways to try it:

- **Staging** (a hosted Supabase project): what we use to test real Google sign-in. Sections 1 to 3, then 4A.
- **Local** (Supabase in Docker): sections 1 to 3, then 4B.

Time: about 15 minutes. Cost: free.

---

## 1. Create a Google Cloud project

1. Go to [console.cloud.google.com](https://console.cloud.google.com) and sign in with the Google account that will **own** the app (yours or the business's).
2. In the project picker at the top, choose **New project**. Name it `Store Management System` and click **Create**. Select it once it's ready.

## 2. Set up the consent screen

Open [Google Auth Platform](https://console.cloud.google.com/auth/overview) and click **Get started**.

1. **App information:** app name `Store Management System`, your support email.
2. **Audience:** choose **External**.
3. **Contact information:** your email. Agree to the policy and click **Create**.
4. Then open **Audience → Test users → Add users** and add every Google account that should be able to sign in while testing (start with your own). While the app is in **Testing**, only these accounts can sign in.

The default scopes (`openid`, `email`, `profile`) are all we need. Don't add others.

## 3. Create the OAuth client

1. Open [Clients](https://console.cloud.google.com/auth/clients) and click **Create client**.
2. Application type: **Web application**. Name: `Admin Web`.
3. **Authorized JavaScript origins:** the address the Admin Web runs on, e.g.
   - `http://localhost:5173` (or the port Vite prints, if 5173 is taken)
4. **Authorized redirect URIs:** the callback of each Supabase you use:
   - Staging: `https://<project-ref>.supabase.co/auth/v1/callback`
   - Local: `http://127.0.0.1:54321/auth/v1/callback`
5. Click **Create**. Copy the **Client ID** (ends in `.apps.googleusercontent.com`) and the **Client secret** (starts with `GOCSPX-`). If you lose the secret, open the client and click **Add secret**.

> Treat the client secret like a password. Never paste it into chat, issues or commits.

Google can take **about 5 minutes** to apply changes to a client.

---

## 4A. Staging (hosted Supabase project)

You need a Supabase project ([supabase.com/dashboard](https://supabase.com/dashboard), free plan). Its **project ref** is the part before `.supabase.co` in its URL.

### Turn on Google in Supabase

1. Dashboard → **Authentication → Sign In / Providers → Google**.
2. Switch on **Enable Sign in with Google**, paste the Client ID and Client secret, click **Save**.
3. Reload the page and check Google now says **Enabled**.
4. **Authentication → URL Configuration:** set **Site URL** to the Admin Web address (e.g. `http://localhost:5173`) and add the same address under **Redirect URLs**.

### Create the tables

From the repository root:

```sh
pnpm exec supabase login                          # opens the browser once
pnpm exec supabase link --project-ref <project-ref>   # asks for the database password
pnpm exec supabase db push --remote --dry-run     # shows what will run
pnpm exec supabase db push --remote               # applies the migrations
```

This applies `supabase/migrations` only. The seed (local test logins) is **not** pushed.

### Point the Admin Web at staging

In `apps/web/.env.local` (never committed), from **Project Settings → API**:

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
VITE_ENABLE_DEV_LOGIN=false
```

Then go to [5. Try it](#5-try-it).

## 4B. Local Supabase (Docker)

1. Copy `supabase/.env.example` to `supabase/.env` (ignored by git) and paste the two values after the `=`, with no quotes or spaces:

   ```
   SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=<your client ID>
   SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=<your client secret>
   ```

2. Restart the local stack so it picks them up:

   ```sh
   pnpm db:stop
   pnpm db:start
   ```

3. Use the local values in `apps/web/.env.local` (see `apps/web/.env.example`).

---

## 5. Try it

1. Start the web app: `pnpm --filter @sms/web dev` and open the address it prints.
2. Click **Continue with Google** and pick a test user.
3. The first time, you'll see **"You don't have access"**. That's correct: the store has no Owner yet.
4. Make yourself the Owner. Open the **SQL Editor** (staging: the Supabase dashboard; local: Studio at `http://127.0.0.1:54323`) and run:

   ```sql
   -- Makes the most recent Google login the store's Owner. No need to type the email.
   insert into public.store_owner (full_name, email)
   select coalesce(raw_user_meta_data->>'full_name', email), email
   from auth.users
   where raw_app_meta_data->'providers' ? 'google'
   order by created_at desc
   limit 1
   returning full_name, email;
   ```

   Check the row it returns is your account. Because your Google login already exists, the database links it immediately. If it says **"No rows returned"**, the Google login didn't reach this Supabase yet: go back to step 2. If it says the key already exists, the store already has an Owner; to hand it to another Google account, run `update public.store_owner set email = 'their@gmail.com';`.

5. Reload the web app. You now see every section.

## Troubleshooting

| What you see                                                         | Cause and fix                                                                                                                                              |
| -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `validation_failed`: "Unsupported provider: provider is not enabled" | Google is off in that Supabase. Staging: section 4A, **Save**, reload and check it says Enabled. Local: values missing from `supabase/.env`, then restart. |
| Google: "Access blocked … Error 400: redirect_uri_mismatch"          | The client lacks that Supabase's exact callback URL (`https`, no trailing slash). Add it under **Authorized redirect URIs**, save, wait ~5 minutes.        |
| Google: "Access blocked … has not completed the Google verification" | That account isn't a test user. Add it under **Audience → Test users**.                                                                                    |
| Back on the sign-in page after choosing an account                   | The web app address isn't in Supabase's **Redirect URLs**. Add it (section 4A).                                                                            |
| "You don't have access" after step 4                                 | The Owner email differs from the Google account's. Check `public.store_owner`.                                                                             |

---

## Before launch: production

Create the production Supabase project the same way (4A) and add to the **same** OAuth client:

| Field                         | Add                                                     |
| ----------------------------- | ------------------------------------------------------- |
| Authorized JavaScript origins | The Netlify site URL, e.g. `https://<site>.netlify.app` |
| Authorized redirect URIs      | `https://<project-ref>.supabase.co/auth/v1/callback`    |

Set that project's **Site URL** to the Netlify URL. Then switch the consent screen from **Testing** to **In production** so the Owner's Google account can sign in without being a test user. (Who gets _in_ is still decided by `store_owner` in the database.)
