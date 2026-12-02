-- =============================================================================
-- Owner-only access tests: linking the Owner's Google login and row-level
-- security on store_owner and store_settings (E2-13, #145).
-- Every rule is tested both ways: who CAN and who CANNOT.
-- Run with: pnpm db:test
--
-- Each test signs in as someone by switching to the `authenticated` role and
-- setting the JWT "sub" claim, which is what auth.uid() reads.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;

select plan(26);

-- Signed-in users can reach the tables (row-level security then limits rows to the Owner).
-- Hosted projects don't grant new tables automatically, so migrations must (20261204000100).
select ok(has_table_privilege('authenticated', 'public.store_owner', 'SELECT'), 'authenticated may select store_owner');
select ok(has_table_privilege('authenticated', 'public.store_settings', 'SELECT'), 'authenticated may select store_settings');

-- -----------------------------------------------------------------------------
-- Fixtures (created as the database owner, so RLS does not apply)
-- -----------------------------------------------------------------------------

-- Start from no Owner (the local seed adds one).
delete from public.store_owner;

-- Logins. "providers" tells us how the person signed in.
insert into auth.users (id, aud, role, email, email_confirmed_at, raw_app_meta_data) values
  -- Someone signs up with email + password using the Owner's address.
  ('33333333-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'owner@t.test', now(), '{"provider":"email","providers":["email"]}'),
  -- A Google login whose email is not confirmed yet.
  ('33333333-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'owner@t.test.pending', null, '{"provider":"google","providers":["google"]}'),
  -- A different Google account.
  ('33333333-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'stranger@t.test', now(), '{"provider":"google","providers":["google"]}');

-- The Owner is set up before they ever sign in (case differs on purpose).
insert into public.store_owner (full_name, email) values ('Test Owner', 'OWNER@t.test');

-- -----------------------------------------------------------------------------
-- Linking the Owner's login
-- -----------------------------------------------------------------------------
select is(
  (select auth_user_id from public.store_owner),
  null,
  'An email + password login with the Owner''s address is NOT linked'
);

-- The real Owner signs in with Google. (auth.users allows one login per email,
-- so the impostor's email login is removed first.)
delete from auth.users where id = '33333333-0000-0000-0000-000000000001';
insert into auth.users (id, aud, role, email, email_confirmed_at, raw_app_meta_data) values
  ('33333333-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'owner@t.test', now(), '{"provider":"google","providers":["google"]}');

select is(
  (select auth_user_id from public.store_owner),
  '33333333-0000-0000-0000-000000000004'::uuid,
  'The Owner''s Google login is linked, ignoring letter case'
);

-- Another Google account signing in later doesn't replace the linked Owner.
update auth.users set raw_app_meta_data = '{"provider":"google","providers":["google"]}'
where id = '33333333-0000-0000-0000-000000000003';

select is(
  (select auth_user_id from public.store_owner),
  '33333333-0000-0000-0000-000000000004'::uuid,
  'An already-linked Owner keeps their login'
);

-- Changing the Owner's email unlinks the old login and links a matching Google login, if any.
update public.store_owner set email = 'stranger@t.test';
select is(
  (select auth_user_id from public.store_owner),
  '33333333-0000-0000-0000-000000000003'::uuid,
  'Changing the Owner email links the existing Google login for the new email'
);

update public.store_owner set email = 'owner@t.test.pending';
select is(
  (select auth_user_id from public.store_owner),
  null,
  'An unconfirmed Google login is NOT linked'
);

-- It's confirmed later: now it links.
update auth.users set email_confirmed_at = now() where id = '33333333-0000-0000-0000-000000000002';
select is(
  (select auth_user_id from public.store_owner),
  '33333333-0000-0000-0000-000000000002'::uuid,
  'The Google login is linked once its email is confirmed'
);

-- Back to the real Owner for the access tests.
update public.store_owner set email = 'owner@t.test', auth_user_id = '33333333-0000-0000-0000-000000000004';

-- -----------------------------------------------------------------------------
-- As the Owner
-- -----------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000004","role":"authenticated"}', true);

select ok(app.is_store_owner(), 'The Owner passes app.is_store_owner()');
select is(public.my_access() ->> 'fullName', 'Test Owner', 'my_access() returns the Owner''s name');
select is(public.my_access() ->> 'email', 'owner@t.test', 'my_access() returns the Owner''s email');
select is((select count(*) from public.store_owner)::int, 1, 'The Owner can read their own record');
select is((select count(*) from public.store_settings)::int, 1, 'The Owner can read the store settings');

update public.store_settings set tax_rate_thousandths = 12000, name = 'Renamed Store';
select is(
  (select tax_rate_thousandths from public.store_settings),
  12000,
  'The Owner can change the tax rate'
);

select throws_ok(
  $$ update public.store_settings set tax_rate_thousandths = 150000 $$,
  '23514', null,
  'A tax rate above 100% is rejected'
);

select throws_ok(
  $$ update public.store_owner set email = 'someone@else.test' $$,
  '42501', null,
  'The Owner can''t change the Owner record from the app'
);

select throws_ok(
  $$ insert into public.store_settings default values $$,
  '42501', null,
  'Nobody can add a second settings row'
);

select throws_ok(
  $$ delete from public.store_settings $$,
  '42501', null,
  'Nobody can delete the settings row'
);

select throws_ok(
  $$ truncate public.store_settings $$,
  '42501', null,
  'TRUNCATE is not allowed (it would bypass row-level security)'
);

reset role;

-- -----------------------------------------------------------------------------
-- As someone else who signed in with Google
-- -----------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000003","role":"authenticated"}', true);

select ok(not app.is_store_owner(), 'Another Google account is NOT the Owner');
select is(public.my_access(), null, 'my_access() returns NULL for anyone but the Owner');
select is((select count(*) from public.store_owner)::int, 0, 'Others can''t see the Owner record');
select is((select count(*) from public.store_settings)::int, 0, 'Others can''t see the store settings');

update public.store_settings set name = 'Hacked';
reset role;
select is((select name from public.store_settings), 'Renamed Store', 'Others can''t change the store settings');

select throws_ok(
  $$ set local role authenticated;
     select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000003","role":"authenticated"}', true);
     insert into public.store_owner (full_name, email) values ('Me', 'stranger@t.test') $$,
  '42501', null,
  'Nobody can make themselves the Owner'
);
reset role;

-- -----------------------------------------------------------------------------
-- Signed out
-- -----------------------------------------------------------------------------
set local role anon;
select throws_ok(
  $$ select * from public.store_settings $$,
  '42501', null,
  'Signed-out visitors can''t read the store settings'
);
reset role;

select * from finish();
rollback;
