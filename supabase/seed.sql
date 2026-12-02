-- =============================================================================
-- Local development seed data. Runs after migrations on `supabase db reset`.
-- NEVER run against staging or production.
--
-- Local-only test logins (email + password, local stack only; production uses Google):
--
--   Role                         Email                    Password
--   Owner                        owner@example.test       local-dev-password
--   Manager, Main Branch (B01)   manager.b01@example.test local-dev-password
--   Manager, North Branch (B02)  manager.b02@example.test local-dev-password
--   Inventory Clerk (B01 + B02)  clerk@example.test       local-dev-password
--   Cashier in B01 (web: no access) cashier@example.test  local-dev-password
--
-- The Admin Web shows the local-only sign-in form when VITE_ENABLE_DEV_LOGIN=true.
-- =============================================================================

-- Branches --------------------------------------------------------------------
insert into public.branches (id, code, name, address, phone) values
  ('b0000000-0000-0000-0000-000000000001', 'B01', 'Main Branch', '1 Market Street', '+63 2 8000 0001'),
  ('b0000000-0000-0000-0000-000000000002', 'B02', 'North Branch', '22 North Avenue', '+63 2 8000 0002');

-- Local test logins -----------------------------------------------------------
-- Email-provider users. The invite-linking trigger only links Google logins,
-- so the staff rows below set auth_user_id directly.
with dev_users (id, email, full_name) as (
  values
    ('a0000000-0000-0000-0000-000000000001'::uuid, 'owner@example.test', 'Olivia Owner'),
    ('a0000000-0000-0000-0000-000000000002'::uuid, 'manager.b01@example.test', 'Marco Manager'),
    ('a0000000-0000-0000-0000-000000000003'::uuid, 'manager.b02@example.test', 'Nina Manager'),
    ('a0000000-0000-0000-0000-000000000004'::uuid, 'clerk@example.test', 'Carl Clerk'),
    ('a0000000-0000-0000-0000-000000000005'::uuid, 'cashier@example.test', 'Ana Cashier')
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

-- Staff -----------------------------------------------------------------------
insert into public.staff_members (id, full_name, email, auth_user_id, is_owner) values
  ('50000000-0000-0000-0000-000000000001', 'Olivia Owner', 'owner@example.test', 'a0000000-0000-0000-0000-000000000001', true),
  ('50000000-0000-0000-0000-000000000002', 'Marco Manager', 'manager.b01@example.test', 'a0000000-0000-0000-0000-000000000002', false),
  ('50000000-0000-0000-0000-000000000003', 'Nina Manager', 'manager.b02@example.test', 'a0000000-0000-0000-0000-000000000003', false),
  ('50000000-0000-0000-0000-000000000004', 'Carl Clerk', 'clerk@example.test', 'a0000000-0000-0000-0000-000000000004', false),
  ('50000000-0000-0000-0000-000000000005', 'Ana Cashier', 'cashier@example.test', 'a0000000-0000-0000-0000-000000000005', false),
  -- PIN-only cashier: no email, never signs in to the Admin Web.
  ('50000000-0000-0000-0000-000000000006', 'Ben Cashier', null, null, false);

insert into public.staff_branch_roles (staff_id, branch_id, role) values
  ('50000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000001', 'manager'),
  ('50000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000002', 'manager'),
  ('50000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000001', 'inventory_clerk'),
  ('50000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000002', 'inventory_clerk'),
  ('50000000-0000-0000-0000-000000000005', 'b0000000-0000-0000-0000-000000000001', 'cashier'),
  ('50000000-0000-0000-0000-000000000006', 'b0000000-0000-0000-0000-000000000002', 'cashier');
