import { hasPermission, type Permission, type StaffAccess } from '@sms/shared';

/** One entry in the main navigation. */
export interface NavItem {
  path: string;
  label: string;
  /** The item shows if the person has ANY of these permissions. */
  permissions: readonly Permission[];
  /** Which epic builds this page (shown on the placeholder until it exists). */
  epic: string;
  /** Starts a new group in the menu (the admin section). */
  startsGroup?: boolean;
}

/**
 * The Admin Web's main navigation, in display order.
 * Matches the sitemap in docs/04-UI-UX.md (section 4.2).
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/dashboard', label: 'Dashboard', permissions: ['dashboard.view'], epic: 'E11' },
  { path: '/sales', label: 'Sales', permissions: ['sales.view'], epic: 'E6' },
  { path: '/products', label: 'Products', permissions: ['products.manage'], epic: 'E4' },
  { path: '/inventory', label: 'Inventory', permissions: ['inventory.manage'], epic: 'E5' },
  { path: '/purchasing', label: 'Purchasing', permissions: ['purchasing.manage'], epic: 'E13' },
  { path: '/customers', label: 'Customers', permissions: ['customers.manage'], epic: 'E14' },
  {
    path: '/reports',
    label: 'Reports',
    permissions: ['reports.view', 'stockReports.view'],
    epic: 'E12',
  },
  {
    path: '/staff',
    label: 'Staff',
    permissions: ['staff.manage'],
    epic: 'E2',
    startsGroup: true,
  },
  { path: '/branches', label: 'Branches', permissions: ['branches.manage'], epic: 'E3' },
  { path: '/devices', label: 'Devices', permissions: ['devices.manage'], epic: 'E2' },
  { path: '/audit-log', label: 'Audit log', permissions: ['audit.view'], epic: 'E15' },
  { path: '/settings', label: 'Settings', permissions: ['settings.manage'], epic: 'E3' },
];

/**
 * The navigation items a person may see, in display order.
 *
 * @example
 * visibleNavItems(clerkAccess).map((item) => item.label);
 * // ['Products', 'Inventory', 'Purchasing', 'Reports']
 */
export function visibleNavItems(access: StaffAccess | null): NavItem[] {
  return NAV_ITEMS.filter((item) =>
    item.permissions.some((permission) => hasPermission(access, permission)),
  );
}
