/** One entry in the main navigation. */
export interface NavItem {
  path: string;
  label: string;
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
  { path: '/home', label: 'Home', epic: 'E11' },
  { path: '/sell', label: 'Sell', epic: 'E6' },
  { path: '/sales', label: 'Sales', epic: 'E6' },
  { path: '/products', label: 'Products', epic: 'E4' },
  { path: '/stock', label: 'Stock', epic: 'E5' },
  { path: '/utang', label: 'Utang', epic: 'E14' },
  { path: '/reports', label: 'Reports', epic: 'E12' },
  { path: '/history', label: 'History', epic: 'E15', startsGroup: true },
  { path: '/settings', label: 'Settings', epic: 'E3' },
];
