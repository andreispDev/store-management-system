import { supabase } from '../../lib/supabase';
import {
  STORE_SETTINGS_COLUMNS,
  storeSettingsSchema,
  type StoreSettings,
  type StoreSettingsUpdate,
} from './settingsSchema';

/**
 * Loads the store's one settings row.
 *
 * @throws If the request fails or the row is missing (only the Owner can read it).
 */
export async function loadStoreSettings(): Promise<StoreSettings> {
  const { data, error } = await supabase
    .from('store_settings')
    .select(STORE_SETTINGS_COLUMNS)
    .single();
  if (error) throw error;
  return storeSettingsSchema.parse(data);
}

/**
 * Saves the settings and returns the row as stored.
 *
 * The table has exactly one row (`id = true`). Row-level security lets only the Owner update it.
 *
 * @throws If the request fails.
 */
export async function saveStoreSettings(update: StoreSettingsUpdate): Promise<StoreSettings> {
  const { data, error } = await supabase
    .from('store_settings')
    .update(update)
    .eq('id', true)
    .select(STORE_SETTINGS_COLUMNS)
    .single();
  if (error) throw error;
  return storeSettingsSchema.parse(data);
}
