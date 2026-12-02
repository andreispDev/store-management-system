/**
 * App icon names → Solar icon names (https://icon-sets.iconify.design/solar/).
 * Screens use the app names (`<Icon name="sell" />`), never Solar names, so an icon
 * can be swapped in one place. Matches the table in docs/04-UI-UX.md.
 *
 * To add an icon: add a line here, then run `pnpm --filter @sms/icons generate`.
 */
export const ICON_NAMES = {
  home: 'home-2-linear',
  sell: 'cart-large-minimalistic-linear',
  sales: 'bill-list-linear',
  products: 'box-linear',
  stock: 'clipboard-list-linear',
  utang: 'notebook-linear',
  reports: 'chart-2-linear',
  history: 'history-linear',
  settings: 'settings-linear',
  signOut: 'logout-2-linear',
  store: 'shop-linear',
  categories: 'widget-4-linear',
  add: 'add-circle-linear',
  search: 'magnifer-linear',
  back: 'alt-arrow-left-linear',
  moveUp: 'alt-arrow-up-linear',
  moveDown: 'alt-arrow-down-linear',
  favorite: 'star-linear',
  favoriteOn: 'star-bold',
  error: 'danger-triangle-linear',
  success: 'check-circle-linear',
  hidden: 'eye-closed-linear',
  shown: 'eye-linear',
  menu: 'hamburger-menu-linear',
  close: 'close-circle-linear',
  price: 'tag-price-linear',
  edit: 'pen-linear',
  receipt: 'bill-list-linear',
  info: 'info-circle-linear',
  themeLight: 'sun-2-linear',
  themeDark: 'moon-linear',
  themeSystem: 'monitor-linear',
} as const;

export type IconName = keyof typeof ICON_NAMES;
