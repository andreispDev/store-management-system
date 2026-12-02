import { z } from 'zod';

import type { OwnerAccess } from './AuthContext';

/** Shape of the JSON returned by the database function `my_access()`. */
const accessSchema = z.object({
  fullName: z.string(),
  email: z.string(),
});

/**
 * Checks the `my_access()` result before the app trusts it.
 *
 * @param data - Raw result from the database. `null` means "this login isn't the store's Owner".
 * @returns The Owner's details, or `null` if they have no access.
 * @throws If the database returned something unexpected (a bug worth reporting).
 */
export function parseAccess(data: unknown): OwnerAccess | null {
  if (data === null) return null;
  return accessSchema.parse(data);
}
