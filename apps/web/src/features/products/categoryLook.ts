import { categoryColors, type CategoryColorKey } from '@sms/design-tokens';
import { CATEGORY_ICONS, type CategoryIconKey } from '@sms/icons';

/** Every icon and color a category can have, in picker order. */
export const CATEGORY_ICON_KEYS = Object.keys(CATEGORY_ICONS) as CategoryIconKey[];
export const CATEGORY_COLOR_KEYS = Object.keys(categoryColors) as CategoryColorKey[];

export interface CategoryLook {
  icon: CategoryIconKey;
  color: CategoryColorKey;
}

/** Words in a category name → a fitting icon and color. First match wins. */
const SUGGESTIONS: [RegExp, CategoryLook][] = [
  [/coffee|kape|tea|choco|milo|3-?in-?1/i, { icon: 'coffee', color: 'amber' }],
  [
    /drink|inumin|soda|juice|water|tubig|beverage|softdrink|beer|alak/i,
    { icon: 'bottle', color: 'sky' },
  ],
  [/snack|chips|biscuit|cracker|chichirya|kutkutin/i, { icon: 'cookie', color: 'amber' }],
  [/candy|candies|sweet|kendi|chocolate|dessert/i, { icon: 'donut', color: 'pink' }],
  [/bread|tinapay|pandesal|bakery|pastr|cake/i, { icon: 'cake', color: 'orange' }],
  [/ice ?cream|sorbetes/i, { icon: 'icecream', color: 'pink' }],
  [/frozen|chill|cold|yelo|ice/i, { icon: 'fridge', color: 'blue' }],
  [/can|de lata|noodle|instant|pancit|sardin|corned/i, { icon: 'chef', color: 'red' }],
  [/ulam|cooked|meal|rice|bigas|kanin/i, { icon: 'plate', color: 'orange' }],
  [/fish|isda|meat|karne|chicken|manok|egg|itlog/i, { icon: 'fish', color: 'teal' }],
  [/fruit|prutas|banana|saging/i, { icon: 'apple', color: 'red' }],
  [/vegetable|gulay|veggie/i, { icon: 'leaf', color: 'green' }],
  [
    /condiment|sauce|toyo|suka|vinegar|oil|mantika|spice|salt|asin|sugar|asukal/i,
    { icon: 'sauce', color: 'lime' },
  ],
  [
    /household|cleaning|detergent|sabong panlaba|bleach|panlinis/i,
    { icon: 'broom', color: 'teal' },
  ],
  [/personal|hygiene|soap|sabon|shampoo|toothpaste|care/i, { icon: 'bath', color: 'violet' }],
  [/medicine|gamot|pharma|vitamin/i, { icon: 'pills', color: 'green' }],
  [/cigar|yosi|tobacco|lighter|posporo/i, { icon: 'fire', color: 'slate' }],
  [/gift|toy|laruan|load|school|supplies/i, { icon: 'gift', color: 'violet' }],
];

/**
 * Suggests an icon and color for a new category from its name, so the Owner rarely
 * has to pick one. Falls back to a bag in orange.
 *
 * @example
 * suggestCategoryLook('Drinks'); // { icon: 'bottle', color: 'sky' }
 */
export function suggestCategoryLook(name: string): CategoryLook {
  return (
    SUGGESTIONS.find(([pattern]) => pattern.test(name))?.[1] ?? { icon: 'bag', color: 'orange' }
  );
}
