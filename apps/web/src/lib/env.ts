import { z } from 'zod';

/**
 * Environment settings for the Admin Web, checked once at startup.
 * See apps/web/.env.example for what each one means.
 */
const envSchema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  VITE_ENABLE_DEV_LOGIN: z.enum(['true', 'false']).default('false'),
});

const parsed = envSchema.safeParse(import.meta.env);
if (!parsed.success) {
  throw new Error(
    `Admin Web is missing settings. Copy apps/web/.env.example to apps/web/.env.local and fill it in.\n${z.prettifyError(parsed.error)}`,
  );
}

export const env = {
  supabaseUrl: parsed.data.VITE_SUPABASE_URL,
  supabasePublishableKey: parsed.data.VITE_SUPABASE_PUBLISHABLE_KEY,
  /** Local-only email + password form. Also requires a dev build, so it can never ship. */
  enableDevLogin: import.meta.env.DEV && parsed.data.VITE_ENABLE_DEV_LOGIN === 'true',
};
