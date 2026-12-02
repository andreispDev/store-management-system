-- =============================================================================
-- Let signed-in users reach the store tables; row-level security decides what
-- they actually see.
--
-- The local Supabase stack grants every new public table to `authenticated`
-- automatically, but hosted projects may not (newer projects don't expose new
-- tables to the Data API by default). Without this grant the Owner gets
-- "permission denied for table store_settings" on staging.
--
-- Rule for every new table: grant the privileges the apps need explicitly in its
-- migration, and keep row-level security on.
-- =============================================================================

grant select on public.store_owner to authenticated;
grant select on public.store_settings to authenticated;
-- Column-level UPDATE on store_settings was already granted in 20261203000100_owner_only.sql.
