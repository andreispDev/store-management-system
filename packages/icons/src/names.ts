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
  share: 'share-linear',
  themeLight: 'sun-2-linear',
  themeDark: 'moon-linear',
  themeSystem: 'monitor-linear',

  // Two-tone (bold duotone) versions: the current menu item, the logo, section headings.
  homeActive: 'home-2-bold-duotone',
  sellActive: 'cart-large-minimalistic-bold-duotone',
  salesActive: 'bill-list-bold-duotone',
  productsActive: 'box-bold-duotone',
  stockActive: 'clipboard-list-bold-duotone',
  utangActive: 'notebook-bold-duotone',
  reportsActive: 'chart-2-bold-duotone',
  historyActive: 'history-bold-duotone',
  settingsActive: 'settings-bold-duotone',
  brandMark: 'shop-2-bold-duotone',
  sectionStore: 'shop-bold-duotone',
  sectionTax: 'sale-bold-duotone',
  sectionDiscount: 'hand-heart-bold-duotone',
  sectionPayment: 'wallet-money-bold-duotone',
  sectionReceipt: 'bill-list-bold-duotone',
  sectionAppearance: 'palette-bold-duotone',
  sectionProduct: 'box-bold-duotone',
  sectionTingi: 'tag-price-bold-duotone',
  sectionStock: 'clipboard-list-bold-duotone',
  sectionCategories: 'widget-4-bold-duotone',
  sectionSearch: 'magnifer-bold-duotone',

  // Category icons (two-tone). Keys match the database check in
  // supabase/migrations/*_category_icons.sql via CATEGORY_ICONS below.
  catBag: 'bag-bold-duotone',
  catBottle: 'bottle-bold-duotone',
  catCoffee: 'cup-hot-bold-duotone',
  catCookie: 'cookie-bold-duotone',
  catDonut: 'donut-bold-duotone',
  catCake: 'cake-bold-duotone',
  catChef: 'chef-hat-bold-duotone',
  catPlate: 'plate-bold-duotone',
  catFridge: 'fridge-bold-duotone',
  catIcecream: 'ice-cream-cone-bold-duotone',
  catFish: 'fish-bold-duotone',
  catApple: 'apple-bold-duotone',
  catLeaf: 'leaf-bold-duotone',
  catSauce: 'waterdrop-bold-duotone',
  catBroom: 'broom-bold-duotone',
  catBath: 'bath-bold-duotone',
  catPills: 'pills-bold-duotone',
  catFire: 'fire-bold-duotone',
  catGift: 'gift-bold-duotone',
  catBox: 'box-minimalistic-bold-duotone',
} as const;

export type IconName = keyof typeof ICON_NAMES;

/**
 * Category icon keys (stored in `categories.icon`) → app icons, with a label for the
 * picker. The database only accepts these keys.
 */
export const CATEGORY_ICONS = {
  bag: { icon: 'catBag', label: 'General' },
  bottle: { icon: 'catBottle', label: 'Drinks' },
  coffee: { icon: 'catCoffee', label: 'Coffee and hot drinks' },
  cookie: { icon: 'catCookie', label: 'Snacks' },
  donut: { icon: 'catDonut', label: 'Sweets' },
  cake: { icon: 'catCake', label: 'Bread and pastries' },
  chef: { icon: 'catChef', label: 'Canned and instant food' },
  plate: { icon: 'catPlate', label: 'Cooked food' },
  fridge: { icon: 'catFridge', label: 'Chilled' },
  icecream: { icon: 'catIcecream', label: 'Ice cream' },
  fish: { icon: 'catFish', label: 'Fish and meat' },
  apple: { icon: 'catApple', label: 'Fruit' },
  leaf: { icon: 'catLeaf', label: 'Vegetables' },
  sauce: { icon: 'catSauce', label: 'Condiments' },
  broom: { icon: 'catBroom', label: 'Household' },
  bath: { icon: 'catBath', label: 'Personal care' },
  pills: { icon: 'catPills', label: 'Medicine' },
  fire: { icon: 'catFire', label: 'Cigarettes and lighters' },
  gift: { icon: 'catGift', label: 'Gifts and toys' },
  box: { icon: 'catBox', label: 'Other' },
} as const satisfies Record<string, { icon: IconName; label: string }>;

export type CategoryIconKey = keyof typeof CATEGORY_ICONS;
