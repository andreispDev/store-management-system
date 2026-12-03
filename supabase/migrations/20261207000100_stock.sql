-- =============================================================================
-- Stock: a ledger of every change, the current level per product, and the
-- low-stock list.
--
-- Rules:
--   * Stock is counted in each product's base unit (sticks, sachets, pieces).
--   * Apps never write a stock level. They insert stock_movements rows and a
--     trigger keeps product_stock up to date, so the level always equals the sum.
--   * The ledger is insert-only: a mistake is fixed with another movement.
--   * Stock may go negative (the phone can oversell while offline); it's shown,
--     never blocked.
--
-- Epics: E5-1 (#52), E5-3 (#54), E5-5 (#56), E5-8 (#147)
-- Docs:  docs/03-DATABASE.md section 3.3
-- =============================================================================

-- Why stock changed.
create type public.stock_reason as enum (
  'opening_balance', -- first count when a product is set up
  'stock_in',        -- restocked after a grocery run
  'sale',            -- sold (written by record_sale, epic E7)
  'refund',          -- returned to stock (record_refund, epic E10)
  'expired',
  'damaged',
  'lost',
  'own_use',         -- the family used it
  'count_correction' -- counted the shelf and fixed the number
);

-- -----------------------------------------------------------------------------
-- The ledger
-- -----------------------------------------------------------------------------

create table public.stock_movements (
  id              uuid primary key default gen_random_uuid(),
  product_id      uuid not null references public.products (id),
  -- Base units: selling 1 pack of 20 sticks is -20.
  quantity_delta  numeric(12, 3) not null check (quantity_delta <> 0),
  reason          public.stock_reason not null,
  -- For stock_in: the new cost of one base unit (also updates the product's cost).
  unit_cost_minor bigint check (unit_cost_minor >= 0),
  note            text check (length(note) <= 200),
  reference_type  text,
  reference_id    uuid,
  created_at      timestamptz not null default now(),
  -- Each reason moves stock the expected way.
  constraint stock_reason_direction check (
    case reason
      when 'opening_balance' then quantity_delta > 0
      when 'stock_in' then quantity_delta > 0
      when 'refund' then quantity_delta > 0
      when 'sale' then quantity_delta < 0
      when 'expired' then quantity_delta < 0
      when 'damaged' then quantity_delta < 0
      when 'lost' then quantity_delta < 0
      when 'own_use' then quantity_delta < 0
      else true -- count_correction can go either way
    end
  ),
  -- A count correction says why (e.g. "Counted the shelf on Monday").
  constraint count_correction_needs_note check (
    reason <> 'count_correction' or length(trim(coalesce(note, ''))) > 0
  ),
  -- Only stock in carries a new cost.
  constraint cost_only_on_stock_in check (unit_cost_minor is null or reason = 'stock_in')
);

create index stock_movements_product_idx on public.stock_movements (product_id, created_at desc);
create index stock_movements_created_idx on public.stock_movements (created_at desc);

-- -----------------------------------------------------------------------------
-- Current level per product: only changed by the trigger below.
-- -----------------------------------------------------------------------------

create table public.product_stock (
  product_id       uuid primary key references public.products (id),
  quantity_on_hand numeric(12, 3) not null default 0,
  updated_at       timestamptz not null default now()
);

-- Adds each movement to the product's level; a stock in with a cost also updates
-- the product's cost (which the price-history trigger then records).
create function app.apply_stock_movement() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.product_stock (product_id, quantity_on_hand, updated_at)
  values (new.product_id, new.quantity_delta, now())
  on conflict (product_id) do update
    set quantity_on_hand = public.product_stock.quantity_on_hand + excluded.quantity_on_hand,
        updated_at = now();

  if new.reason = 'stock_in' and new.unit_cost_minor is not null then
    update public.products set cost_minor = new.unit_cost_minor where id = new.product_id;
  end if;
  return new;
end;
$$;

create trigger stock_movements_apply
  after insert on public.stock_movements
  for each row execute function app.apply_stock_movement();

-- -----------------------------------------------------------------------------
-- Count correction: "I counted 37 on the shelf". The database works out the
-- difference in one step, so it can't race with a sale arriving at the same time.
-- -----------------------------------------------------------------------------

create function public.correct_stock_count(p_product_id uuid, p_counted numeric, p_note text)
returns numeric
language plpgsql security definer set search_path = '' as $$
declare
  v_current numeric;
  v_delta numeric;
begin
  if not app.is_store_owner() then
    raise exception 'Only the store Owner can correct stock' using errcode = '42501';
  end if;
  if p_counted is null or p_counted < 0 then
    raise exception 'The counted quantity must be 0 or more' using errcode = '22023';
  end if;

  -- Lock the level so a sale uploading at the same moment waits for us.
  select quantity_on_hand into v_current
  from public.product_stock where product_id = p_product_id for update;
  v_delta := p_counted - coalesce(v_current, 0);

  if v_delta <> 0 then
    insert into public.stock_movements (product_id, quantity_delta, reason, note)
    values (p_product_id, v_delta, 'count_correction', p_note);
  end if;
  return v_delta;
end;
$$;

revoke execute on function public.correct_stock_count(uuid, numeric, text) from anon, public;
grant execute on function public.correct_stock_count(uuid, numeric, text) to authenticated;

-- -----------------------------------------------------------------------------
-- Stock levels with the low-stock flag, for the Stock page and the "Bibilhin" list.
-- security_invoker: the caller's row-level security applies (Owner only).
-- -----------------------------------------------------------------------------

create view public.stock_levels with (security_invoker = true) as
select
  p.id as product_id,
  coalesce(s.quantity_on_hand, 0) as quantity_on_hand,
  coalesce(p.reorder_level, st.default_reorder_level) as reorder_level,
  coalesce(s.quantity_on_hand, 0) <= coalesce(p.reorder_level, st.default_reorder_level) as is_low,
  s.updated_at
from public.products p
cross join public.store_settings st
left join public.product_stock s on s.product_id = p.id
where p.is_active and p.track_stock;

-- -----------------------------------------------------------------------------
-- Row-level security and privileges (explicit: hosted projects don't add them)
-- -----------------------------------------------------------------------------

alter table public.stock_movements enable row level security;
alter table public.product_stock enable row level security;

revoke all on public.stock_movements, public.product_stock, public.stock_levels from anon;
revoke all on public.stock_movements, public.product_stock, public.stock_levels from authenticated;

grant select on public.stock_movements to authenticated;
grant insert (product_id, quantity_delta, reason, unit_cost_minor, note)
  on public.stock_movements to authenticated;
grant select on public.product_stock to authenticated;
grant select on public.stock_levels to authenticated;

create policy "owner reads movements" on public.stock_movements
  for select to authenticated
  using (app.is_store_owner());

-- The apps may record restocking and losses directly. Sales and refunds only come
-- through record_sale / record_refund (later epics), which check the totals.
create policy "owner records stock changes" on public.stock_movements
  for insert to authenticated
  with check (
    app.is_store_owner()
    and reason in ('opening_balance', 'stock_in', 'expired', 'damaged', 'lost', 'own_use')
  );

create policy "owner reads stock levels" on public.product_stock
  for select to authenticated
  using (app.is_store_owner());
