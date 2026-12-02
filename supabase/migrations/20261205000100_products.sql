-- =============================================================================
-- Products: categories, products (with tingi pack fields) and price history.
--
-- Money is integer centavos. Stock quantities (epic E5) are counted in a
-- product's base unit; a "pack" is pack_size base units (tingi).
--
-- Epics: E4-1 (#46), E4-3 (#48), E4-4 (#49), E4-7 (#146)
-- Docs:  docs/03-DATABASE.md section 3.2
-- =============================================================================

-- The smallest unit a product is sold in. Stock is counted in this unit.
create type public.product_unit as enum (
  'piece', 'sachet', 'stick', 'bottle', 'can', 'kg', 'g', 'l', 'ml'
);

-- Which price changed, for the price history.
create type public.price_field as enum ('price', 'pack_price', 'cost');

-- -----------------------------------------------------------------------------
-- Categories
-- -----------------------------------------------------------------------------

create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (length(trim(name)) between 1 and 40),
  sort_order integer not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- No two categories with the same name, ignoring letter case.
create unique index categories_name_key on public.categories (lower(name));

create trigger categories_set_updated_at before update on public.categories
  for each row execute function app.set_updated_at();

-- -----------------------------------------------------------------------------
-- Products
-- -----------------------------------------------------------------------------

create table public.products (
  id               uuid primary key default gen_random_uuid(),
  name             text not null check (length(trim(name)) between 1 and 80),
  category_id      uuid references public.categories (id),
  base_unit        public.product_unit not null default 'piece',
  -- Price of one base unit, tax included.
  price_minor      bigint not null check (price_minor >= 0),
  -- Cost of one base unit, for profit. Null until the Owner enters it.
  cost_minor       bigint check (cost_minor >= 0),
  -- Tingi: a product can also be sold as a whole pack. All three are set, or none.
  pack_name        text check (length(trim(pack_name)) between 1 and 20),
  pack_size        integer check (pack_size between 2 and 10000),
  pack_price_minor bigint check (pack_price_minor >= 0),
  -- Low-stock threshold in base units; null = use the store default.
  reorder_level    numeric(12, 3) check (reorder_level >= 0),
  image_path       text,
  is_favorite      boolean not null default false,
  track_stock      boolean not null default true,
  is_active        boolean not null default true,
  -- Lower-case name, for fast search on the phone and web.
  search_text      text generated always as (lower(name)) stored,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  constraint pack_fields_together check (
    (pack_name is null and pack_size is null and pack_price_minor is null)
    or (pack_name is not null and pack_size is not null and pack_price_minor is not null)
  )
);

create unique index products_name_key on public.products (lower(name));
create index products_category_idx on public.products (category_id);
create index products_search_idx on public.products (search_text);

create trigger products_set_updated_at before update on public.products
  for each row execute function app.set_updated_at();

-- -----------------------------------------------------------------------------
-- Price history: one row per changed price, written by a trigger.
-- -----------------------------------------------------------------------------

create table public.product_price_history (
  id         bigint generated always as identity primary key,
  product_id uuid not null references public.products (id),
  field      public.price_field not null,
  old_minor  bigint,
  new_minor  bigint,
  changed_at timestamptz not null default now()
);

create index product_price_history_product_idx
  on public.product_price_history (product_id, changed_at desc);

-- Records each changed price (selling price, pack price, cost).
create function app.log_price_change() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.price_minor is distinct from old.price_minor then
    insert into public.product_price_history (product_id, field, old_minor, new_minor)
    values (new.id, 'price', old.price_minor, new.price_minor);
  end if;
  if new.pack_price_minor is distinct from old.pack_price_minor then
    insert into public.product_price_history (product_id, field, old_minor, new_minor)
    values (new.id, 'pack_price', old.pack_price_minor, new.pack_price_minor);
  end if;
  if new.cost_minor is distinct from old.cost_minor then
    insert into public.product_price_history (product_id, field, old_minor, new_minor)
    values (new.id, 'cost', old.cost_minor, new.cost_minor);
  end if;
  return new;
end;
$$;

create trigger products_log_price_change
  after update of price_minor, pack_price_minor, cost_minor on public.products
  for each row execute function app.log_price_change();

-- -----------------------------------------------------------------------------
-- Row-level security and privileges
--
-- Grants are explicit: hosted projects don't grant new tables automatically
-- (see 20261204000100_grant_store_tables.sql). Nothing is ever deleted:
-- products and categories are deactivated so old sales still point to them.
-- -----------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_price_history enable row level security;

revoke all on public.categories, public.products, public.product_price_history from anon;
revoke all on public.categories, public.products, public.product_price_history from authenticated;

grant select, insert, update on public.categories to authenticated;
grant select on public.products to authenticated;
grant insert (
  id, name, category_id, base_unit, price_minor, cost_minor,
  pack_name, pack_size, pack_price_minor, reorder_level, image_path,
  is_favorite, track_stock, is_active
) on public.products to authenticated;
grant update (
  name, category_id, base_unit, price_minor, cost_minor,
  pack_name, pack_size, pack_price_minor, reorder_level, image_path,
  is_favorite, track_stock, is_active
) on public.products to authenticated;
grant select on public.product_price_history to authenticated;

create policy "owner manages categories" on public.categories
  for all to authenticated
  using (app.is_store_owner())
  with check (app.is_store_owner());

create policy "owner manages products" on public.products
  for all to authenticated
  using (app.is_store_owner())
  with check (app.is_store_owner());

create policy "owner reads price history" on public.product_price_history
  for select to authenticated
  using (app.is_store_owner());
