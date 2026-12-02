-- =============================================================================
-- Category icons and colors: each category gets a colored icon (e.g. a blue
-- bottle for Drinks, an amber cookie for Snacks) shown on the Sell screen and in
-- the product list. The Owner picks them on the Categories page.
--
-- The allowed keys match packages/icons (CATEGORY_ICONS) and
-- packages/design-tokens (categoryColors); the web app tests check they agree.
-- =============================================================================

alter table public.categories
  add column icon text not null default 'bag'
    check (icon in (
      'bag', 'bottle', 'coffee', 'cookie', 'donut', 'cake', 'chef', 'plate', 'fridge',
      'icecream', 'fish', 'apple', 'leaf', 'sauce', 'broom', 'bath', 'pills', 'fire',
      'gift', 'box'
    )),
  add column color text not null default 'orange'
    check (color in (
      'orange', 'amber', 'lime', 'green', 'teal', 'sky', 'blue', 'violet', 'pink', 'red', 'slate'
    ));

-- The table-level INSERT and UPDATE grants from 20261205000100_products.sql cover the
-- new columns; row-level security still limits them to the Owner.
