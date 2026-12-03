-- =============================================================================
-- Stock tests: the ledger keeps levels right, reasons move stock the right way,
-- count corrections, low-stock flags, and who may do what (E5).
-- Run with: pnpm db:test
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;

select plan(22);

-- -----------------------------------------------------------------------------
-- Fixtures (as the database owner, so RLS does not apply)
-- -----------------------------------------------------------------------------
delete from public.store_owner;
insert into auth.users (id, aud, role, email, email_confirmed_at, raw_app_meta_data) values
  ('77777777-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'owner@s.test', now(), '{"provider":"google","providers":["google"]}'),
  ('77777777-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'other@s.test', now(), '{"provider":"google","providers":["google"]}');
insert into public.store_owner (full_name, email) values ('Owner', 'owner@s.test');
update public.store_settings set default_reorder_level = 5;

insert into public.products (id, name, base_unit, price_minor, cost_minor, pack_name, pack_size, pack_price_minor, reorder_level) values
  ('88888888-0000-0000-0000-000000000001', 'Stock Test Cigarettes', 'stick', 1000, 850, 'pack', 20, 18000, 10),
  ('88888888-0000-0000-0000-000000000002', 'Stock Test Cola', 'bottle', 2000, 1500, null, null, null, null);

-- -----------------------------------------------------------------------------
-- As the Owner
-- -----------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"77777777-0000-0000-0000-000000000001","role":"authenticated"}', true);

select is(
  (select quantity_on_hand from public.stock_levels where product_id = '88888888-0000-0000-0000-000000000002'),
  0::numeric,
  'A product with no movements has 0 in stock'
);
select ok(
  (select is_low from public.stock_levels where product_id = '88888888-0000-0000-0000-000000000002'),
  'Empty stock is low'
);

insert into public.stock_movements (product_id, quantity_delta, reason)
values ('88888888-0000-0000-0000-000000000001', 40, 'opening_balance');
insert into public.stock_movements (product_id, quantity_delta, reason, unit_cost_minor, note)
values ('88888888-0000-0000-0000-000000000001', 20, 'stock_in', 875, 'Puregold');
insert into public.stock_movements (product_id, quantity_delta, reason, note)
values ('88888888-0000-0000-0000-000000000001', -3, 'damaged', 'Wet');

select is(
  (select quantity_on_hand from public.product_stock where product_id = '88888888-0000-0000-0000-000000000001'),
  57::numeric,
  'The level is the sum of the movements: 40 + 20 - 3'
);
select is(
  (select cost_minor from public.products where id = '88888888-0000-0000-0000-000000000001'),
  875::bigint,
  'Stock in with a cost updates the product cost'
);
select is(
  (select count(*) from public.product_price_history where product_id = '88888888-0000-0000-0000-000000000001' and field = 'cost')::int,
  1,
  'The cost change is recorded in price history'
);
select ok(
  not (select is_low from public.stock_levels where product_id = '88888888-0000-0000-0000-000000000001'),
  '57 sticks is not low when the product''s level is 10'
);

-- Count correction: counted 50 on the shelf.
select is(
  public.correct_stock_count('88888888-0000-0000-0000-000000000001', 50, 'Counted the shelf'),
  -7::numeric,
  'A count of 50 when the system says 57 records -7'
);
select is(
  (select quantity_on_hand from public.product_stock where product_id = '88888888-0000-0000-0000-000000000001'),
  50::numeric,
  'After the count the level matches the shelf'
);
select is(
  public.correct_stock_count('88888888-0000-0000-0000-000000000001', 50, 'Same again'),
  0::numeric,
  'Counting the same number again records nothing'
);
select is(
  (select count(*) from public.stock_movements where reason = 'count_correction')::int,
  1,
  'Only the real difference was recorded'
);

-- Wrong directions and missing details are refused.
select throws_ok(
  $$ insert into public.stock_movements (product_id, quantity_delta, reason)
     values ('88888888-0000-0000-0000-000000000002', -5, 'stock_in') $$,
  '23514', null,
  'Stock in must add stock'
);
select throws_ok(
  $$ insert into public.stock_movements (product_id, quantity_delta, reason)
     values ('88888888-0000-0000-0000-000000000002', 5, 'expired') $$,
  '23514', null,
  'Expired must remove stock'
);
select throws_ok(
  $$ insert into public.stock_movements (product_id, quantity_delta, reason, unit_cost_minor)
     values ('88888888-0000-0000-0000-000000000002', -1, 'lost', 100) $$,
  '23514', null,
  'Only stock in carries a cost'
);
select throws_ok(
  $$ select public.correct_stock_count('88888888-0000-0000-0000-000000000002', -1, 'x') $$,
  '22023', null,
  'A count below 0 is refused'
);

-- Sales, refunds and corrections don't go in directly.
select throws_ok(
  $$ insert into public.stock_movements (product_id, quantity_delta, reason)
     values ('88888888-0000-0000-0000-000000000002', -1, 'sale') $$,
  '42501', null,
  'Sales are only recorded through record_sale'
);
select throws_ok(
  $$ insert into public.stock_movements (product_id, quantity_delta, reason, note)
     values ('88888888-0000-0000-0000-000000000002', 3, 'count_correction', 'x') $$,
  '42501', null,
  'Count corrections go through correct_stock_count'
);

-- The ledger and levels can't be edited.
select throws_ok(
  $$ update public.stock_movements set quantity_delta = 1000 $$,
  '42501', null,
  'Movements can''t be changed'
);
select throws_ok(
  $$ delete from public.stock_movements $$,
  '42501', null,
  'Movements can''t be deleted'
);
select throws_ok(
  $$ update public.product_stock set quantity_on_hand = 1000 $$,
  '42501', null,
  'Stock levels can''t be written directly'
);

reset role;

-- -----------------------------------------------------------------------------
-- As someone else
-- -----------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"77777777-0000-0000-0000-000000000002","role":"authenticated"}', true);

select is((select count(*) from public.stock_levels)::int, 0, 'Others can''t see stock levels');
select throws_ok(
  $$ insert into public.stock_movements (product_id, quantity_delta, reason)
     values ('88888888-0000-0000-0000-000000000002', 5, 'stock_in') $$,
  '42501', null,
  'Others can''t add stock'
);
select throws_ok(
  $$ select public.correct_stock_count('88888888-0000-0000-0000-000000000001', 0, 'x') $$,
  '42501', null,
  'Others can''t correct stock'
);
reset role;

select * from finish();
rollback;
