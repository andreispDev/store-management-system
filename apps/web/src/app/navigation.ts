import type { IconName } from '@sms/icons';

/** One entry in the main navigation. */
export interface NavItem {
  path: string;
  label: string;
  /** Line icon for the menu. */
  icon: IconName;
  /** Two-tone icon for the current page. */
  iconActive: IconName;
  /** Which epic builds this page (shown on the placeholder until it exists). */
  epic: string;
  /** Starts a new group in the menu. */
  startsGroup?: boolean;
}

/**
 * The web app's main navigation, in display order.
 * Matches the sitemap in docs/04-UI-UX.md (section 5.2). The Owner sees all of it.
 */
export const NAV_ITEMS: readonly NavItem[] = [
  { path: '/home', label: 'Home', icon: 'home', iconActive: 'homeActive', epic: 'E11' },
  { path: '/sell', label: 'Sell', icon: 'sell', iconActive: 'sellActive', epic: 'E6' },
  { path: '/sales', label: 'Sales', icon: 'sales', iconActive: 'salesActive', epic: 'E6' },
  {
    path: '/products',
    label: 'Products',
    icon: 'products',
    iconActive: 'productsActive',
    epic: 'E4',
  },
  { path: '/stock', label: 'Stock', icon: 'stock', iconActive: 'stockActive', epic: 'E5' },
  { path: '/utang', label: 'Utang', icon: 'utang', iconActive: 'utangActive', epic: 'E14' },
  { path: '/reports', label: 'Reports', icon: 'reports', iconActive: 'reportsActive', epic: 'E12' },
  {
    path: '/history',
    label: 'History',
    icon: 'history',
    iconActive: 'historyActive',
    epic: 'E15',
    startsGroup: true,
  },
  {
    path: '/settings',
    label: 'Settings',
    icon: 'settings',
    iconActive: 'settingsActive',
    epic: 'E3',
  },
];
