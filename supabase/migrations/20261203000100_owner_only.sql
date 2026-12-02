-- =============================================================================
-- Owner only: one small store, one user.
--
-- Replaces the multi-branch access model (branches, staff, roles per branch,
-- POS device logins) with:
--   * store_owner     the one person who can sign in (set during setup)
--   * store_settings  the store's details, tax rate and checkout options
--   * app.is_store_owner()  the single question every access rule asks
--
-- The existing Owner (if any) is carried over, so an already-linked Google
-- login keeps working.
--
-- Epic: E2-13 (#145)
-- Docs: docs/03-DATABASE.md sections 3.1 and 4, docs/02-ARCHITECTURE.md section 4
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. The Owner
-- -----------------------------------------------------------------------------

-- Exactly one row: id is always true.
create table public.store_owner (
  id           boolean primary key default true check (id),
  full_name    text not null check (length(trim(full_name)) > 0),
  email        text not null check (email like '%_@_%'), -- compared case-insensitively
  auth_user_id uuid unique references auth.users (id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger store_owner_set_updated_at before update on public.store_owner
  for each row execute function app.set_updated_at();

-- Carry over the current Owner from the old model, keeping their linked login.
insert into public.store_owner (full_name, email, auth_user_id)
select full_name, email::text, auth_user_id
from public.staff_members
where is_owner and is_active and email is not null
order by created_at
limit 1;

-- -----------------------------------------------------------------------------
-- 2. Remove the multi-branch model
-- -----------------------------------------------------------------------------

drop trigger on_auth_user_link_staff on auth.users;
drop function public.my_access();

-- Dropped in one statement because their policies refer to each other.
-- This also drops their policies, triggers and indexes.
drop table public.devices, public.staff_branch_roles, public.staff_members, public.branches;

drop function app.link_auth_user_to_staff();
drop function app.link_staff_to_existing_user();
drop function app.manages_staff_member(uuid);
drop function app.works_in_branch(uuid);
drop function app.has_branch_role(uuid, public.staff_role[]);
drop function app.is_owner();
drop function app.current_device_branch_id();
drop function app.current_staff_id();
drop type public.staff_role;

-- -----------------------------------------------------------------------------
-- 3. Store settings
-- -----------------------------------------------------------------------------

-- Exactly one row: id is always true. Currency (PHP) and time zone (Asia/Manila)
-- are constants in packages/shared, not settings.
create table public.store_settings (
  id                          boolean primary key default true check (id),
  name                        text not null default 'My Store' check (length(trim(name)) > 0),
  address                     text,
  contact                     text,
  tin                         text, -- optional; shown on receipts when set
  logo_path                   text, -- optional; Supabase Storage path
  -- Percentages are stored as thousandths of a percent: 12000 = 12%.
  tax_rate_thousandths        integer not null default 0 check (tax_rate_thousandths between 0 and 100000),
  tax_label                   text not null default 'VAT',
  sc_pwd_discount_thousandths integer not null default 20000
                                check (sc_pwd_discount_thousandths between 0 and 100000),
  sc_pwd_vat_exempt           boolean not null default true,
  gcash_enabled               boolean not null default true,
  maya_enabled                boolean not null default true,
  utang_enabled               boolean not null default true,
  receipt_footer              text not null default 'Salamat po!',
  default_reorder_level       integer not null default 5 check (default_reorder_level >= 0),
  created_at                  timestamptz not null default now(),
  updated_at                  timestamptz not null default now()
);

create trigger store_settings_set_updated_at before update on public.store_settings
  for each row execute function app.set_updated_at();

insert into public.store_settings default values;

-- -----------------------------------------------------------------------------
-- 4. Access helper
-- -----------------------------------------------------------------------------

-- True if the signed-in login is linked to the store's Owner.
-- SECURITY DEFINER so it can read store_owner without that table's own policy;
-- search_path = '' forces fully qualified names.
create function app.is_store_owner() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.store_owner
    where auth_user_id = auth.uid());
$$;

revoke execute on function app.is_store_owner() from anon, public;
grant execute on function app.is_store_owner() to authenticated;

-- What the apps need after sign-in: am I the Owner, and what's my name?
-- Returns NULL for anyone else, so the app shows "No access".
create function public.my_access() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('fullName', o.full_name, 'email', o.email)
  from public.store_owner o
  where o.auth_user_id = auth.uid();
$$;

revoke execute on function public.my_access() from anon, public;
grant execute on function public.my_access() to authenticated;

-- -----------------------------------------------------------------------------
-- 5. Linking the Owner's Google login
--
-- Only a login that came from **Google** with a **confirmed** email is linked
-- (app.is_verified_google_user). An email + password sign-up with the Owner's
-- address can never take over the store.
-- -----------------------------------------------------------------------------

-- When a Google login is created or confirmed, link it if it's the Owner's email.
create function app.link_owner_login() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if app.is_verified_google_user(new) then
    update public.store_owner
    set auth_user_id = new.id
    where lower(email) = lower(new.email)
      and auth_user_id is null;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_link_owner
  after insert or update of email, email_confirmed_at, raw_app_meta_data on auth.users
  for each row execute function app.link_owner_login();

-- When the Owner is set (or their email changes) and a matching Google login already exists, link it now.
create function app.link_owner_to_existing_login() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and lower(new.email) <> lower(old.email) then
    new.auth_user_id := null; -- a new email means the old login no longer counts
  end if;
  if new.auth_user_id is null then
    select u.id into new.auth_user_id
    from auth.users u
    where lower(u.email) = lower(new.email)
      and app.is_verified_google_user(u)
    limit 1;
  end if;
  return new;
end;
$$;

create trigger store_owner_link_existing_login
  before insert or update of email on public.store_owner
  for each row execute function app.link_owner_to_existing_login();

-- -----------------------------------------------------------------------------
-- 6. Row-level security
-- -----------------------------------------------------------------------------

alter table public.store_owner enable row level security;
alter table public.store_settings enable row level security;

-- Signed-out visitors get nothing. TRUNCATE ignores row-level security, so no app user may run it.
revoke all on public.store_owner, public.store_settings from anon;
revoke truncate on public.store_owner, public.store_settings from authenticated;

-- store_owner: the apps can only read it. It's set during setup (SQL editor),
-- so nobody can make themselves the Owner from an app.
revoke insert, update, delete on public.store_owner from authenticated;

create policy "owner reads themselves" on public.store_owner
  for select to authenticated
  using (auth_user_id = auth.uid());

-- store_settings: the Owner reads and edits the one row; nobody adds or removes it.
revoke insert, update, delete on public.store_settings from authenticated;
grant update (
  name, address, contact, tin, logo_path,
  tax_rate_thousandths, tax_label, sc_pwd_discount_thousandths, sc_pwd_vat_exempt,
  gcash_enabled, maya_enabled, utang_enabled, receipt_footer, default_reorder_level
) on public.store_settings to authenticated;

create policy "owner reads settings" on public.store_settings
  for select to authenticated
  using (app.is_store_owner());

create policy "owner updates settings" on public.store_settings
  for update to authenticated
  using (app.is_store_owner())
  with check (app.is_store_owner());
