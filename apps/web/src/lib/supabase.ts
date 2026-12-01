import { createClient } from '@supabase/supabase-js';

import { env } from './env';

/**
 * The one Supabase client for the Admin Web.
 *
 * Uses the publishable key only. Every query runs as the signed-in person,
 * and row-level security in the database decides what they can see.
 */
export const supabase = createClient(env.supabaseUrl, env.supabasePublishableKey);
