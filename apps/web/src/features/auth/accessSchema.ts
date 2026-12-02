import type { StaffAccess } from '@sms/shared';
import { z } from 'zod';

/** Shape of the JSON returned by the database function `my_access()`. */
const accessSchema = z.object({
  staffId: z.string(),
  fullName: z.string(),
  email: z.string().nullable(),
  isOwner: z.boolean(),
  roles: z.array(
    z.object({
      branchId: z.string(),
      branchCode: z.string(),
      branchName: z.string(),
      role: z.enum(['manager', 'inventory_clerk', 'cashier']),
    }),
  ),
});

/**
 * Checks the `my_access()` result before the app trusts it.
 *
 * @param data - Raw result from the database. `null` means "not active, invited staff".
 * @returns The person's access, or `null` if they have none.
 * @throws If the database returned something unexpected (a bug worth reporting).
 */
export function parseAccess(data: unknown): StaffAccess | null {
  if (data === null) return null;
  return accessSchema.parse(data);
}
