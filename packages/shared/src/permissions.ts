/**
 * Who may do what, where.
 *
 * Mirrors the permission matrix in docs/02-ARCHITECTURE.md (section 4.4).
 * The **database** enforces these rules with row-level security; the apps use
 * this file only to decide what to show (menus, buttons, pages), so people
 * never see options they can't use.
 */

/** A person's job in one branch. The Owner is a separate flag, not a role. */
export type StaffRole = 'manager' | 'inventory_clerk' | 'cashier';

/** One role a person has in one branch. */
export interface BranchRole {
  branchId: string;
  branchCode: string;
  branchName: string;
  role: StaffRole;
}

/** What the signed-in person can access. Returned by the database's `my_access()`. */
export interface StaffAccess {
  staffId: string;
  fullName: string;
  email: string | null;
  isOwner: boolean;
  roles: BranchRole[];
}

/** Everything the Admin Web can show or do. */
export type Permission =
  | 'dashboard.view'
  | 'sales.view'
  | 'products.manage'
  | 'inventory.manage'
  | 'purchasing.manage'
  | 'customers.manage'
  | 'reports.view'
  | 'stockReports.view'
  | 'staff.manage'
  | 'devices.manage'
  | 'audit.view'
  | 'branches.manage'
  | 'settings.manage';

/** Permissions only the Owner has. */
const OWNER_ONLY: readonly Permission[] = ['branches.manage', 'settings.manage'];

/** What each role may do in the branches where they have it. */
const ROLE_PERMISSIONS: Readonly<Record<StaffRole, readonly Permission[]>> = {
  manager: [
    'dashboard.view',
    'sales.view',
    'products.manage',
    'inventory.manage',
    'purchasing.manage',
    'customers.manage',
    'reports.view',
    'stockReports.view',
    'staff.manage',
    'devices.manage',
    'audit.view',
  ],
  inventory_clerk: [
    'products.manage',
    'inventory.manage',
    'purchasing.manage',
    'stockReports.view',
  ],
  // Cashiers work on the POS app only.
  cashier: [],
};

/**
 * Checks whether a person has a permission, in one branch or in any branch.
 *
 * @param access - The signed-in person's access, or `null` if they have none.
 * @param permission - What they want to do.
 * @param branchId - Limit the check to this branch. Omit to ask "in any branch?".
 * @returns `true` if allowed. The Owner is allowed everything, everywhere.
 *
 * @example
 * hasPermission(access, 'staff.manage');            // manages staff anywhere?
 * hasPermission(access, 'staff.manage', branchId);  // in this branch?
 */
export function hasPermission(
  access: StaffAccess | null,
  permission: Permission,
  branchId?: string,
): boolean {
  if (!access) return false;
  if (access.isOwner) return true;
  if (OWNER_ONLY.includes(permission)) return false;

  return access.roles.some(
    (role) =>
      (branchId === undefined || role.branchId === branchId) &&
      ROLE_PERMISSIONS[role.role].includes(permission),
  );
}

/**
 * Checks whether a person can use the Admin Web at all.
 *
 * Cashiers with no other role can't: they work on the POS app only.
 */
export function canUseAdminWeb(access: StaffAccess | null): boolean {
  if (!access) return false;
  if (access.isOwner) return true;
  return access.roles.some((role) => ROLE_PERMISSIONS[role.role].length > 0);
}
