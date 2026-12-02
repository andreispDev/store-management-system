-- =============================================================================
-- Local development seed data. Runs after migrations on `supabase db reset`.
-- NEVER run against staging or production.
--
-- Local-only test logins (email + password, local stack only; real use is Google):
--
--   Who                          Email                    Password
--   Store Owner                  owner@example.test       local-dev-password
--   Someone else (no access)     stranger@example.test    local-dev-password
--
-- The web app shows the local-only sign-in form when VITE_ENABLE_DEV_LOGIN=true.
-- =============================================================================

-- Store details -----------------------------------------------------------------
update public.store_settings set
  name = 'Tindahan ni Aling Rosa (demo)',
  address = 'Purok 4, Brgy. San Jose',
  contact = '0917 000 0000';

-- Local test logins -----------------------------------------------------------
with dev_users (id, email, full_name) as (
  values
    ('a0000000-0000-0000-0000-000000000001'::uuid, 'owner@example.test', 'Rosa Owner'),
    ('a0000000-0000-0000-0000-000000000002'::uuid, 'stranger@example.test', 'Sam Stranger')
)
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000', id, 'authenticated', 'authenticated', email,
  extensions.crypt('local-dev-password', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', jsonb_build_object('full_name', full_name),
  now(), now(), '', '', '', ''
from dev_users;

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id,
       jsonb_build_object('sub', id::text, 'email', email, 'email_verified', true),
       'email', now(), now(), now()
from auth.users
where id::text like 'a0000000-%';

-- The Owner -----------------------------------------------------------------------
-- Only Google logins are linked automatically, so the local email login is linked directly.
insert into public.store_owner (full_name, email, auth_user_id) values
  ('Rosa Owner', 'owner@example.test', 'a0000000-0000-0000-0000-000000000001');
