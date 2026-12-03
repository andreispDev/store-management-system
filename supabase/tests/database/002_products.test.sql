-- =============================================================================
-- Products tests: tingi pack rules, price history and row-level security
-- on categories, products and product_price_history (E4, #46 #48 #49 #146).
-- Run with: pnpm db:test
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;

select plan(23);

-- -----------------------------------------------------------------------------
-- Fixtures (as the database owner, so RLS does not apply)
-- -----------------------------------------------------------------------------
delete from public.store_owner;
insert into auth.users (id, aud, role, email, email_confirmed_at, raw_app_meta_data) values
  ('44444444-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'owner@p.test', now(), '{"provider":"google","providers":["google"]}'),
  ('44444444-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'other@p.test', now(), '{"provider":"google","providers":["google"]}');
insert into public.store_owner (full_name, email) values ('Owner', 'owner@p.test');

insert into public.categories (id, name) values ('55555555-0000-0000-0000-000000000001', 'Test Drinks');

-- -----------------------------------------------------------------------------
-- Category icons and colors (20261206000100_category_icons.sql)
-- -----------------------------------------------------------------------------
select is(
  (select icon || '/' || color from public.categories where id = '55555555-0000-0000-0000-000000000001'),
  'bag/orange',
  'A new category starts with the bag icon in orange'
);

select throws_ok(
  $$ update public.categories set icon = 'rocket' where id = '55555555-0000-0000-0000-000000000001' $$,
  '23514', null,
  'Only icons from the app''s list are allowed'
);

select throws_ok(
  $$ update public.categories set color = '#ff00ff' where id = '55555555-0000-0000-0000-000000000001' $$,
  '23514', null,
  'Only colors from the app''s palette are allowed'
);

-- -----------------------------------------------------------------------------
-- Grants (hosted projects don't add them automatically)
-- -----------------------------------------------------------------------------
select ok(has_table_privilege('authenticated', 'public.products', 'SELECT'), 'authenticated may select products');
select ok(has_table_privilege('authenticated', 'public.categories', 'INSERT'), 'authenticated may insert categories');
select ok(not has_table_privilege('authenticated', 'public.products', 'DELETE'), 'nobody deletes products (deactivate instead)');
select ok(not has_table_privilege('anon', 'public.products', 'SELECT'), 'signed-out visitors may not select products');

-- -----------------------------------------------------------------------------
-- As the Owner
-- -----------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"44444444-0000-0000-0000-000000000001","role":"authenticated"}', true);

select lives_ok(
  $$ insert into public.products (id, name, category_id, base_unit, price_minor, cost_minor)
     values ('66666666-0000-0000-0000-000000000001', 'Test Cola', '55555555-0000-0000-0000-000000000001', 'bottle', 2000, 1500) $$,
  'The Owner can add a product'
);

select lives_ok(
  $$ insert into public.products (id, name, base_unit, price_minor, pack_name, pack_size, pack_price_minor)
     values ('66666666-0000-0000-0000-000000000002', 'Test Cigarettes', 'stick', 1000, 'pack', 20, 18000) $$,
  'The Owner can add a tingi product (sold by stick or pack)'
);

select throws_ok(
  $$ insert into public.products (name, price_minor, pack_name, pack_size)
     values ('Half Pack', 1000, 'pack', 20) $$,
  '23514', null,
  'Pack name, size and price must be set together'
);

select throws_ok(
  $$ insert into public.products (name, price_minor, pack_name, pack_size, pack_price_minor)
     values ('One Pack', 1000, 'pack', 1, 1000) $$,
  '23514', null,
  'A pack holds at least 2 pieces'
);

select throws_ok(
  $$ insert into public.products (name, price_minor) values ('Negative', -1) $$,
  '23514', null,
  'Prices cannot be negative'
);

select throws_ok(
  $$ insert into public.products (name, price_minor) values ('TEST COLA', 2000) $$,
  '23505', null,
  'Two products cannot share a name, ignoring letter case'
);

select throws_ok(
  $$ insert into public.categories (name) values ('test drinks') $$,
  '23505', null,
  'Two categories cannot share a name, ignoring letter case'
);

-- Price history
update public.products set price_minor = 2200 where id = '66666666-0000-0000-0000-000000000001';
update public.products set name = 'Test Cola 290ml' where id = '66666666-0000-0000-0000-000000000001';
select results_eq(
  $$ select field::text, old_minor, new_minor from public.product_price_history
     where product_id = '66666666-0000-0000-0000-000000000001' $$,
  $$ values ('price', 2000::bigint, 2200::bigint) $$,
  'A price change is recorded once; a name change is not a price change'
);

update public.products set pack_price_minor = 17500, cost_minor = 850 where id = '66666666-0000-0000-0000-000000000002';
select is(
  (select count(*) from public.product_price_history where product_id = '66666666-0000-0000-0000-000000000002')::int,
  2,
  'Pack price and cost changes are both recorded'
);

select throws_ok(
  $$ insert into public.product_price_history (product_id, field, old_minor, new_minor)
     values ('66666666-0000-0000-0000-000000000001', 'price', 1, 2) $$,
  '42501', null,
  'Nobody can write price history directly'
);

select throws_ok(
  $$ delete from public.products where id = '66666666-0000-0000-0000-000000000001' $$,
  '42501', null,
  'Products are deactivated, never deleted'
);

select throws_ok(
  $$ update public.products set search_text = 'x' $$,
  null::char(5), null, -- Postgres rejects it either as a generated column or for privileges
  'The search text is generated, not written by the app'
);

reset role;

-- -----------------------------------------------------------------------------
-- As someone else
-- -----------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"44444444-0000-0000-0000-000000000002","role":"authenticated"}', true);

select is((select count(*) from public.products)::int, 0, 'Others cannot see products');
select is((select count(*) from public.product_price_history)::int, 0, 'Others cannot see price history');
select throws_ok(
  $$ insert into public.categories (name) values ('Sneaky') $$,
  '42501', null,
  'Others cannot add categories'
);

update public.products set price_minor = 1 where id = '66666666-0000-0000-0000-000000000001';
reset role;
select is(
  (select price_minor from public.products where id = '66666666-0000-0000-0000-000000000001'),
  2200::bigint,
  'Others cannot change prices'
);

select * from finish();
rollback;
