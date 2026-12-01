-- =============================================================================
-- Access foundation: branches, staff, roles per branch, POS devices,
-- the helper functions every access rule (RLS policy) uses, and the trigger
-- that links a Google sign-in to an invited staff record.
--
-- Epics: E2-3 (tables + RLS helpers), E2-4 (invite linking)
-- Docs:  docs/03-DATABASE.md sections 3.1 and 4, docs/02-ARCHITECTURE.md section 4
-- =============================================================================

create extension if not exists citext with schema extensions;

-- Helper functions live in their own schema so they are never exposed as API endpoints.
create schema if not exists app;
grant usage on schema app to authenticated;
-- Supabase Auth inserts into auth.users, which fires the invite-linking trigger below.
grant usage on schema app to supabase_auth_admin;

-- -----------------------------------------------------------------------------
-- Types
-- -----------------------------------------------------------------------------

-- A person's job in one branch. The Owner is a flag on staff_members, not a role,
-- because the Owner has access to every branch.
create type public.staff_role as enum ('manager', 'inventory_clerk', 'cashier');

-- -----------------------------------------------------------------------------
-- Shared trigger: keep updated_at current
-- -----------------------------------------------------------------------------

create function app.set_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Tables
-- -----------------------------------------------------------------------------

-- A physical store location.
create table public.branches (
  id         uuid primary key default gen_random_uuid(),
  code       text not null unique check (code ~ '^[A-Z0-9]{2,6}$'), -- e.g. B01, used in receipt numbers
  name       text not null check (length(trim(name)) > 0),
  address    text,
  phone      text,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- A person who works for the business. Invited by email; linked to a login on first Google sign-in.
-- Cashiers may have no email: they only use a PIN on a POS device.
create table public.staff_members (
  id           uuid primary key default gen_random_uuid(),
  full_name    text not null check (length(trim(full_name)) > 0),
  email        extensions.citext unique,
  auth_user_id uuid unique references auth.users (id) on delete set null,
  is_owner     boolean not null default false,
  is_active    boolean not null default true,
  invited_by   uuid references public.staff_members (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint owner_needs_email check (not is_owner or email is not null)
);

-- Who does what, where. One role per person per branch.
create table public.staff_branch_roles (
  staff_id   uuid not null references public.staff_members (id) on delete cascade,
  branch_id  uuid not null references public.branches (id) on delete cascade,
  role       public.staff_role not null,
  created_at timestamptz not null default now(),
  primary key (staff_id, branch_id)
);

create index staff_branch_roles_branch_idx on public.staff_branch_roles (branch_id);

-- A registered POS tablet or phone. Each device has its own machine login (auth_user_id),
-- created by the register-device Node function (epic E2-7), never by a client directly.
create table public.devices (
  id                   uuid primary key default gen_random_uuid(),
  branch_id            uuid not null references public.branches (id),
  code                 text not null check (code ~ '^T[0-9]{2,3}$'), -- e.g. T01, used in receipt numbers
  name                 text not null check (length(trim(name)) > 0),
  auth_user_id         uuid unique references auth.users (id) on delete set null,
  registered_by        uuid references public.staff_members (id) on delete set null,
  last_synced_at       timestamptz,
  pending_upload_count integer not null default 0 check (pending_upload_count >= 0),
  app_version          text,
  is_active            boolean not null default true,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  unique (branch_id, code)
);

create trigger branches_set_updated_at before update on public.branches
  for each row execute function app.set_updated_at();
create trigger staff_members_set_updated_at before update on public.staff_members
  for each row execute function app.set_updated_at();
create trigger devices_set_updated_at before update on public.devices
  for each row execute function app.set_updated_at();

-- -----------------------------------------------------------------------------
-- Access helper functions (used by RLS policies)
--
-- SECURITY DEFINER lets them read staff tables without triggering those tables'
-- own policies (which would loop). search_path = '' forces fully qualified names.
-- -----------------------------------------------------------------------------

-- The staff_members.id of the signed-in person, or NULL if they are not active staff.
create function app.current_staff_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select id from public.staff_members
  where auth_user_id = auth.uid() and is_active;
$$;

-- The branch of the signed-in POS device, or NULL if the caller is not an active device.
create function app.current_device_branch_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select branch_id from public.devices
  where auth_user_id = auth.uid() and is_active;
$$;

-- True if the signed-in person is the active Owner.
create function app.is_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select is_owner from public.staff_members
     where auth_user_id = auth.uid() and is_active),
    false);
$$;

-- True if the signed-in person has one of the given roles in the branch. The Owner always passes.
create function app.has_branch_role(p_branch_id uuid, p_roles public.staff_role[])
returns boolean
language sql stable security definer set search_path = '' as $$
  select app.is_owner() or exists (
    select 1 from public.staff_branch_roles r
    where r.staff_id = app.current_staff_id()
      and r.branch_id = p_branch_id
      and r.role = any (p_roles));
$$;

-- True if the signed-in person has any role at all in the branch. The Owner always passes.
create function app.works_in_branch(p_branch_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select app.has_branch_role(p_branch_id, enum_range(null::public.staff_role));
$$;

-- True if the staff member has a role in at least one branch the signed-in person manages.
create function app.manages_staff_member(p_staff_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select app.is_owner() or exists (
    select 1 from public.staff_branch_roles theirs
    where theirs.staff_id = p_staff_id
      and app.has_branch_role(theirs.branch_id, '{manager}'));
$$;

grant execute on all functions in schema app to authenticated;
revoke execute on all functions in schema app from anon, public;
grant execute on function app.set_updated_at() to public; -- trigger function, harmless

-- -----------------------------------------------------------------------------
-- What the Admin Web needs after sign-in: who am I, and what can I do where?
-- Returns NULL for anyone who is not active, invited staff, so the app shows "No access".
-- -----------------------------------------------------------------------------

create function public.my_access() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'staffId', s.id,
    'fullName', s.full_name,
    'email', s.email,
    'isOwner', s.is_owner,
    'roles', coalesce((
      select jsonb_agg(
               jsonb_build_object(
                 'branchId', b.id,
                 'branchCode', b.code,
                 'branchName', b.name,
                 'role', r.role)
               order by b.code)
      from public.staff_branch_roles r
      join public.branches b on b.id = r.branch_id and b.is_active
      where r.staff_id = s.id), '[]'::jsonb)
  )
  from public.staff_members s
  where s.auth_user_id = auth.uid() and s.is_active;
$$;

revoke execute on function public.my_access() from anon, public;
grant execute on function public.my_access() to authenticated;

-- -----------------------------------------------------------------------------
-- Invite linking (E2-4)
--
-- Only a login that came from **Google** with a **confirmed** email may be linked.
-- This stops someone from signing up with email + password using an invited
-- person's address and taking over their staff record.
-- -----------------------------------------------------------------------------

-- True if the auth user signed in with Google and the email is confirmed.
create function app.is_verified_google_user(p_user auth.users) returns boolean
language sql immutable set search_path = '' as $$
  select p_user.email_confirmed_at is not null
     and coalesce(p_user.raw_app_meta_data -> 'providers' ? 'google', false);
$$;

-- When a Google login is created (or confirmed), link it to the invited staff record with that email.
create function app.link_auth_user_to_staff() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if app.is_verified_google_user(new) then
    update public.staff_members
    set auth_user_id = new.id
    where lower(email::text) = lower(new.email)
      and auth_user_id is null;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_link_staff
  after insert or update of email, email_confirmed_at, raw_app_meta_data on auth.users
  for each row execute function app.link_auth_user_to_staff();

-- When someone is invited (or their email changes) and a matching Google login already exists, link it now.
create function app.link_staff_to_existing_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.email is not null and new.auth_user_id is null then
    select u.id into new.auth_user_id
    from auth.users u
    where lower(u.email) = lower(new.email::text)
      and app.is_verified_google_user(u)
    limit 1;
  end if;
  return new;
end;
$$;

create trigger staff_members_link_existing_user
  before insert or update of email on public.staff_members
  for each row execute function app.link_staff_to_existing_user();

-- -----------------------------------------------------------------------------
-- Row-level security
-- -----------------------------------------------------------------------------

alter table public.branches enable row level security;
alter table public.staff_members enable row level security;
alter table public.staff_branch_roles enable row level security;
alter table public.devices enable row level security;

-- Signed-out visitors get nothing from these tables.
revoke all on public.branches, public.staff_members, public.staff_branch_roles, public.devices from anon;
-- TRUNCATE ignores row-level security, so no app user may run it.
revoke truncate on public.branches, public.staff_members, public.staff_branch_roles, public.devices
  from authenticated;

-- branches ---------------------------------------------------------------------
create policy "staff read branches they work in" on public.branches
  for select to authenticated
  using (app.works_in_branch(id));

create policy "devices read their own branch" on public.branches
  for select to authenticated
  using (id = app.current_device_branch_id());

create policy "owner manages branches" on public.branches
  for all to authenticated
  using (app.is_owner())
  with check (app.is_owner());

-- staff_members ----------------------------------------------------------------
-- Only these columns can be written by the apps. is_owner and auth_user_id are set
-- by the database (seed, invite-linking trigger), never by a client.
revoke insert, update on public.staff_members from authenticated;
grant insert (full_name, email, invited_by) on public.staff_members to authenticated;
grant update (full_name, email, is_active) on public.staff_members to authenticated;

create policy "staff read themselves" on public.staff_members
  for select to authenticated
  using (auth_user_id = auth.uid());

create policy "owner and managers read their staff" on public.staff_members
  for select to authenticated
  using (app.manages_staff_member(id));

-- Owner and managers can invite. A new person has no branch role yet, so managers
-- add one in their own branch straight after (see staff_branch_roles policies).
create policy "owner and managers invite staff" on public.staff_members
  for insert to authenticated
  with check (app.is_owner() or exists (
    select 1 from public.staff_branch_roles r
    where r.staff_id = app.current_staff_id() and r.role = 'manager'));

create policy "owner and managers update their staff" on public.staff_members
  for update to authenticated
  using (app.manages_staff_member(id) and not is_owner)
  with check (not is_owner);

-- staff_branch_roles -------------------------------------------------------------
create policy "staff read their own roles" on public.staff_branch_roles
  for select to authenticated
  using (staff_id = app.current_staff_id());

create policy "managers read roles in their branches" on public.staff_branch_roles
  for select to authenticated
  using (app.has_branch_role(branch_id, '{manager}'));

create policy "managers assign roles in their branches" on public.staff_branch_roles
  for all to authenticated
  using (app.has_branch_role(branch_id, '{manager}'))
  with check (app.has_branch_role(branch_id, '{manager}'));

-- devices ------------------------------------------------------------------------
-- No client writes: register-device / deactivate-device Node functions use the secret key.
revoke insert, update, delete on public.devices from authenticated;

create policy "managers read devices in their branches" on public.devices
  for select to authenticated
  using (app.has_branch_role(branch_id, '{manager}'));

create policy "devices read themselves" on public.devices
  for select to authenticated
  using (auth_user_id = auth.uid());
