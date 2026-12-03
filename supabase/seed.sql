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

-- Categories and products ---------------------------------------------------------
-- Prices are in centavos: 2000 = ₱20.00. Pack fields are tingi (sell a pack or a piece).
insert into public.categories (id, name, sort_order, icon, color) values
  ('c0000000-0000-0000-0000-000000000001', 'Drinks', 1, 'bottle', 'sky'),
  ('c0000000-0000-0000-0000-000000000002', 'Snacks', 2, 'cookie', 'amber'),
  ('c0000000-0000-0000-0000-000000000003', 'Canned goods', 3, 'chef', 'red'),
  ('c0000000-0000-0000-0000-000000000004', 'Condiments', 4, 'sauce', 'lime'),
  ('c0000000-0000-0000-0000-000000000005', 'Household', 5, 'broom', 'teal'),
  ('c0000000-0000-0000-0000-000000000006', 'Cigarettes', 6, 'fire', 'slate');

insert into public.products
  (name, category_id, base_unit, price_minor, cost_minor, pack_name, pack_size, pack_price_minor, is_favorite)
values
  ('Coke Mismo 290ml',     'c0000000-0000-0000-0000-000000000001', 'bottle', 2000, 1650, null, null, null, true),
  ('Kopiko Black 3-in-1',  'c0000000-0000-0000-0000-000000000001', 'sachet',  800,  620, 'strip', 10, 7500, true),
  ('Bear Brand Swak',      'c0000000-0000-0000-0000-000000000001', 'sachet', 1200,  950, null, null, null, false),
  ('Piattos Cheese 40g',   'c0000000-0000-0000-0000-000000000002', 'piece',  2000, 1600, null, null, null, true),
  ('Skyflakes Crackers',   'c0000000-0000-0000-0000-000000000002', 'piece',   800,  610, 'pack', 10, 7500, false),
  ('Lucky Me Pancit Canton', 'c0000000-0000-0000-0000-000000000003', 'piece', 1600, 1280, null, null, null, true),
  ('Argentina Corned Beef 150g', 'c0000000-0000-0000-0000-000000000003', 'can', 4200, 3600, null, null, null, false),
  ('Silver Swan Soy Sauce 200ml', 'c0000000-0000-0000-0000-000000000004', 'bottle', 2200, 1800, null, null, null, false),
  ('Datu Puti Vinegar Sachet', 'c0000000-0000-0000-0000-000000000004', 'sachet', 500, 380, null, null, null, false),
  ('Surf Powder 65g',      'c0000000-0000-0000-0000-000000000005', 'sachet', 1000,  820, null, null, null, false),
  ('Safeguard Soap 60g',   'c0000000-0000-0000-0000-000000000005', 'piece',  3500, 2900, null, null, null, false),
  ('Marlboro Red',         'c0000000-0000-0000-0000-000000000006', 'stick',  1000,  850, 'pack', 20, 18000, true);

-- Opening stock (base units). A few are low on purpose, to fill the "Bibilhin" list.
insert into public.stock_movements (product_id, quantity_delta, reason)
select p.id, v.qty, 'opening_balance'
from (values
  ('Coke Mismo 290ml', 4),
  ('Kopiko Black 3-in-1', 46),
  ('Bear Brand Swak', 24),
  ('Piattos Cheese 40g', 12),
  ('Skyflakes Crackers', 30),
  ('Lucky Me Pancit Canton', 3),
  ('Argentina Corned Beef 150g', 8),
  ('Silver Swan Soy Sauce 200ml', 6),
  ('Surf Powder 65g', 20),
  ('Safeguard Soap 60g', 9),
  ('Marlboro Red', 63)
) as v(name, qty)
join public.products p on p.name = v.name;
-- Datu Puti Vinegar Sachet has no stock yet (shows as out of stock).
