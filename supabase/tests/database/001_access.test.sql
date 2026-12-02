-- =============================================================================
-- Access foundation tests: invite linking (E2-4) and row-level security (E2-3).
-- Every rule is tested both ways: who CAN and who CANNOT.
-- Run with: pnpm db:test
--
-- Each test signs in as someone by switching to the `authenticated` role and
-- setting the JWT "sub" claim, which is what auth.uid() reads.
-- =============================================================================
begin;
create extension if not exists pgtap with schema extensions;

select plan(32);

-- -----------------------------------------------------------------------------
-- Fixtures (created as the database owner, so RLS does not apply)
-- -----------------------------------------------------------------------------
insert into public.branches (id, code, name) values
  ('11111111-0000-0000-0000-000000000001', 'TB1', 'Test Branch One'),
  ('11111111-0000-0000-0000-000000000002', 'TB2', 'Test Branch Two');

-- Staff are invited (by email) before they ever sign in.
insert into public.staff_members (id, full_name, email, is_owner) values
  ('22222222-0000-0000-0000-000000000001', 'Test Owner', 'owner@t.test', true),
  ('22222222-0000-0000-0000-000000000002', 'Test Manager', 'MANAGER@t.test', false), -- case differs on purpose
  ('22222222-0000-0000-0000-000000000003', 'Test Clerk', 'clerk@t.test', false),
  ('22222222-0000-0000-0000-000000000004', 'Test Cashier', null, false),
  ('22222222-0000-0000-0000-000000000005', 'Late Joiner', 'late@t.test', false),
  ('22222222-0000-0000-0000-000000000006', 'Pending Person', 'pending@t.test', false);

insert into public.staff_branch_roles (staff_id, branch_id, role) values
  ('22222222-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000001', 'manager'),
  ('22222222-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000001', 'inventory_clerk'),
  ('22222222-0000-0000-0000-000000000003', '11111111-0000-0000-0000-000000000002', 'inventory_clerk'),
  ('22222222-0000-0000-0000-000000000004', '11111111-0000-0000-0000-000000000001', 'cashier');

-- Logins. "providers" tells us how the person signed in.
insert into auth.users (id, aud, role, email, email_confirmed_at, raw_app_meta_data) values
  ('33333333-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'owner@t.test', now(), '{"provider":"google","providers":["google"]}'),
  ('33333333-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'manager@t.test', now(), '{"provider":"google","providers":["google"]}'),
  ('33333333-0000-0000-0000-000000000003', 'authenticated', 'authenticated', 'clerk@t.test', now(), '{"provider":"google","providers":["google"]}'),
  ('33333333-0000-0000-0000-000000000004', 'authenticated', 'authenticated', 'stranger@t.test', now(), '{"provider":"google","providers":["google"]}'),
  -- Someone signs up with email + password using an invited person's address.
  ('33333333-0000-0000-0000-000000000005', 'authenticated', 'authenticated', 'late@t.test', now(), '{"provider":"email","providers":["email"]}'),
  -- A Google login whose email is not confirmed yet.
  ('33333333-0000-0000-0000-000000000006', 'authenticated', 'authenticated', 'pending@t.test', null, '{"provider":"google","providers":["google"]}'),
  -- A Google login that exists before the person is invited.
  ('33333333-0000-0000-0000-000000000007', 'authenticated', 'authenticated', 'early@t.test', now(), '{"provider":"google","providers":["google"]}'),
  -- A POS device's machine login.
  ('33333333-0000-0000-0000-000000000008', 'authenticated', 'authenticated', 'device-tb1-t01@devices.internal', now(), '{"provider":"email","providers":["email"]}');

insert into public.devices (id, branch_id, code, name, auth_user_id) values
  ('44444444-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000001', 'T01', 'Front counter', '33333333-0000-0000-0000-000000000008'),
  ('44444444-0000-0000-0000-000000000002', '11111111-0000-0000-0000-000000000002', 'T01', 'Other branch tablet', null);

-- -----------------------------------------------------------------------------
-- Invite linking (E2-4)
-- -----------------------------------------------------------------------------
select is(
  (select auth_user_id from public.staff_members where id = '22222222-0000-0000-0000-000000000001'),
  '33333333-0000-0000-0000-000000000001'::uuid,
  'A Google sign-in links to the invited staff record with the same email');

select is(
  (select auth_user_id from public.staff_members where id = '22222222-0000-0000-0000-000000000002'),
  '33333333-0000-0000-0000-000000000002'::uuid,
  'Email matching ignores upper/lower case');

select is(
  (select auth_user_id from public.staff_members where id = '22222222-0000-0000-0000-000000000005'),
  null,
  'An email + password sign-up does NOT take over an invited staff record');

select is(
  (select auth_user_id from public.staff_members where id = '22222222-0000-0000-0000-000000000006'),
  null,
  'A Google login with an unconfirmed email is not linked yet');

update auth.users set email_confirmed_at = now() where id = '33333333-0000-0000-0000-000000000006';
select is(
  (select auth_user_id from public.staff_members where id = '22222222-0000-0000-0000-000000000006'),
  '33333333-0000-0000-0000-000000000006'::uuid,
  'It is linked as soon as the email is confirmed');

insert into public.staff_members (id, full_name, email) values
  ('22222222-0000-0000-0000-000000000007', 'Early Bird', 'early@t.test');
select is(
  (select auth_user_id from public.staff_members where id = '22222222-0000-0000-0000-000000000007'),
  '33333333-0000-0000-0000-000000000007'::uuid,
  'Inviting someone who already signed in with Google links them immediately');

-- -----------------------------------------------------------------------------
-- Owner
-- -----------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000001","role":"authenticated"}', true);

select is(
  (select count(*) from public.branches where code in ('TB1', 'TB2')), 2::bigint,
  'Owner sees every branch');
select is(
  (select (public.my_access() ->> 'isOwner')::boolean), true,
  'my_access() tells the Owner they are the Owner');
select lives_ok(
  $$ update public.branches set name = 'Renamed by owner' where code = 'TB2' $$,
  'Owner can edit branches');

-- -----------------------------------------------------------------------------
-- Manager of TB1
-- -----------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000002","role":"authenticated"}', true);

select is(
  (select array_agg(code) from public.branches where code in ('TB1', 'TB2')), array['TB1'],
  'Manager sees only the branch they work in');
select is(
  (select jsonb_array_length(public.my_access() -> 'roles')), 1,
  'my_access() lists the manager''s one branch role');
select is(
  (select count(*) from public.devices where branch_id in ('11111111-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002')),
  1::bigint,
  'Manager sees devices in their branch only');

update public.branches set name = 'Hacked' where code = 'TB1';
select lives_ok(
  $$ insert into public.staff_branch_roles (staff_id, branch_id, role)
     values ('22222222-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000001', 'cashier') $$,
  'Manager can give someone a role in their own branch');
select throws_ok(
  $$ insert into public.staff_branch_roles (staff_id, branch_id, role)
     values ('22222222-0000-0000-0000-000000000005', '11111111-0000-0000-0000-000000000002', 'cashier') $$,
  '42501', null,
  'Manager cannot give roles in another branch');
select lives_ok(
  $$ insert into public.staff_members (full_name, email) values ('New Hire', 'newhire@t.test') $$,
  'Manager can invite a new person');
select throws_ok(
  $$ insert into public.staff_members (full_name, email, is_owner) values ('Sneaky', 'sneaky@t.test', true) $$,
  '42501', null,
  'Manager cannot create an Owner');
select throws_ok(
  $$ update public.staff_members set auth_user_id = null where id = '22222222-0000-0000-0000-000000000003' $$,
  '42501', null,
  'Nobody can change which login a staff record is linked to');
select is(
  (select count(*) from public.staff_members where id::text like '22222222-%'),
  4::bigint,
  'Manager sees staff in their branch (self, clerk, cashier, late joiner) and nobody else');

update public.staff_members set is_active = false where id = '22222222-0000-0000-0000-000000000007';
select throws_ok(
  $$ truncate public.staff_branch_roles $$,
  '42501', null,
  'App users can never TRUNCATE (it would skip row-level security)');

reset role;
select is(
  (select name from public.branches where code = 'TB1'), 'Test Branch One',
  'Manager''s attempt to rename a branch changed nothing');
select is(
  (select is_active from public.staff_members where id = '22222222-0000-0000-0000-000000000007'), true,
  'Manager cannot deactivate someone outside their branches');

-- -----------------------------------------------------------------------------
-- Inventory Clerk in TB1 and TB2
-- -----------------------------------------------------------------------------
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000003","role":"authenticated"}', true);

select is(
  (select count(*) from public.branches where code in ('TB1', 'TB2')), 2::bigint,
  'Clerk sees both branches they work in');
select is(
  (select count(*) from public.devices where branch_id in ('11111111-0000-0000-0000-000000000001', '11111111-0000-0000-0000-000000000002')),
  0::bigint,
  'Clerk cannot see devices');
select is(
  (select count(*) from public.staff_members where id::text like '22222222-%'), 1::bigint,
  'Clerk sees only their own staff record');

-- -----------------------------------------------------------------------------
-- Signed in with Google, but never invited
-- -----------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000004","role":"authenticated"}', true);

select is(public.my_access(), null, 'my_access() is empty for someone who was never invited');
select is(
  (select count(*) from public.branches where code in ('TB1', 'TB2')), 0::bigint,
  'An uninvited login sees no branches');
select is(
  (select count(*) from public.staff_members), 0::bigint,
  'An uninvited login sees no staff');

-- -----------------------------------------------------------------------------
-- POS device in TB1
-- -----------------------------------------------------------------------------
select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000008","role":"authenticated"}', true);

select is(
  (select array_agg(code) from public.branches where code in ('TB1', 'TB2')), array['TB1'],
  'A device sees only its own branch');
select is(
  (select array_agg(id) from public.devices),
  array['44444444-0000-0000-0000-000000000001'::uuid],
  'A device sees only itself');
select throws_ok(
  $$ update public.devices set is_active = true where code = 'T01' $$,
  '42501', null,
  'A device cannot edit device records');

-- -----------------------------------------------------------------------------
-- Deactivated staff and signed-out visitors
-- -----------------------------------------------------------------------------
reset role;
update public.staff_members set is_active = false where id = '22222222-0000-0000-0000-000000000002';
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"33333333-0000-0000-0000-000000000002","role":"authenticated"}', true);
select is(
  (select count(*) from public.branches where code in ('TB1', 'TB2')), 0::bigint,
  'A deactivated manager loses access immediately');

reset role;
set local role anon;
select throws_ok(
  $$ select * from public.branches $$,
  '42501', null,
  'Signed-out visitors cannot read branches at all');

reset role;
select * from finish();
rollback;
