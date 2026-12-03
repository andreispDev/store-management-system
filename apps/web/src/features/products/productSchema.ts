import type { CategoryColorKey } from '@sms/design-tokens';
import type { CategoryIconKey } from '@sms/icons';
import { parseMoneyInput, PRODUCT_UNITS, type ProductUnit, type TingiProduct } from '@sms/shared';
import { z } from 'zod';

import { CATEGORY_COLOR_KEYS, CATEGORY_ICON_KEYS } from './categoryLook';

// ---------------------------------------------------------------------------
// Database rows
// ---------------------------------------------------------------------------

export const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  sort_order: z.number().int(),
  is_active: z.boolean(),
  icon: z.enum(CATEGORY_ICON_KEYS as [CategoryIconKey, ...CategoryIconKey[]]),
  color: z.enum(CATEGORY_COLOR_KEYS as [CategoryColorKey, ...CategoryColorKey[]]),
});

export type Category = z.infer<typeof categorySchema>;

export const CATEGORY_COLUMNS = Object.keys(categorySchema.shape).join(', ');

export const productSchema = z.object({
  id: z.string(),
  name: z.string(),
  category_id: z.string().nullable(),
  base_unit: z.enum(PRODUCT_UNITS as [ProductUnit, ...ProductUnit[]]),
  // bigint columns arrive as numbers; centavo amounts stay far below 2^53.
  price_minor: z.number().int(),
  cost_minor: z.number().int().nullable(),
  pack_name: z.string().nullable(),
  pack_size: z.number().int().nullable(),
  pack_price_minor: z.number().int().nullable(),
  reorder_level: z.number().nullable(),
  is_favorite: z.boolean(),
  is_active: z.boolean(),
});

export type Product = z.infer<typeof productSchema>;

export const PRODUCT_COLUMNS = Object.keys(productSchema.shape).join(', ');

/** The product fields the tingi helpers in `@sms/shared` need. */
export function toTingiProduct(product: Product): TingiProduct {
  return {
    baseUnit: product.base_unit,
    priceMinor: product.price_minor,
    pack:
      product.pack_name && product.pack_size && product.pack_price_minor !== null
        ? { name: product.pack_name, size: product.pack_size, priceMinor: product.pack_price_minor }
        : null,
  };
}

// ---------------------------------------------------------------------------
// The product form
// ---------------------------------------------------------------------------

/** What the form holds while the Owner edits: text as typed, plus checkboxes. */
export interface ProductFormValues {
  name: string;
  categoryId: string; // '' = no category
  baseUnit: ProductUnit;
  price: string;
  cost: string;
  soldByPack: boolean;
  packName: string;
  packSize: string;
  packPrice: string;
  reorderLevel: string;
  isFavorite: boolean;
  isActive: boolean;
}

/** Fields that can have an error, in the order they appear on the page. */
export const PRODUCT_FIELDS = [
  'name',
  'price',
  'cost',
  'packName',
  'packSize',
  'packPrice',
  'reorderLevel',
] as const;

export type ProductField = (typeof PRODUCT_FIELDS)[number];

export const NAME_MAX_LENGTH = 80;
export const PACK_NAME_MAX_LENGTH = 20;

/** A blank form for a new product. */
export function emptyProductForm(): ProductFormValues {
  return {
    name: '',
    categoryId: '',
    baseUnit: 'piece',
    price: '',
    cost: '',
    soldByPack: false,
    packName: 'pack',
    packSize: '',
    packPrice: '',
    reorderLevel: '',
    isFavorite: false,
    isActive: true,
  };
}

/** Centavos as the Owner would type them: 1950 → "19.50". */
export function minorToInput(minor: number | null): string {
  return minor === null ? '' : (minor / 100).toFixed(2);
}

/** Converts a saved product into form values. */
export function toProductForm(product: Product): ProductFormValues {
  return {
    name: product.name,
    categoryId: product.category_id ?? '',
    baseUnit: product.base_unit,
    price: minorToInput(product.price_minor),
    cost: minorToInput(product.cost_minor),
    soldByPack: product.pack_size !== null,
    packName: product.pack_name ?? 'pack',
    packSize: product.pack_size === null ? '' : String(product.pack_size),
    packPrice: minorToInput(product.pack_price_minor),
    reorderLevel: product.reorder_level === null ? '' : String(product.reorder_level),
    isFavorite: product.is_favorite,
    isActive: product.is_active,
  };
}

const MONEY_HINT = 'Enter an amount in pesos, for example 20 or 19.50.';

/**
 * Checks one field.
 *
 * @returns An error message that says how to fix it, or `null` if the value is fine.
 */
export function validateProductField(
  field: ProductField,
  values: ProductFormValues,
): string | null {
  const value = values[field].trim();
  switch (field) {
    case 'name':
      if (!value) return 'Enter the product name.';
      return value.length > NAME_MAX_LENGTH ? `Use ${NAME_MAX_LENGTH} characters or fewer.` : null;
    case 'price':
      if (!value) return 'Enter the selling price.';
      return parseMoneyInput(value) === null ? MONEY_HINT : null;
    case 'cost':
      return value && parseMoneyInput(value) === null ? MONEY_HINT : null;
    case 'packName':
      if (!values.soldByPack) return null;
      if (!value) return 'Enter what the pack is called, for example pack or box.';
      return value.length > PACK_NAME_MAX_LENGTH
        ? `Use ${PACK_NAME_MAX_LENGTH} characters or fewer.`
        : null;
    case 'packSize': {
      if (!values.soldByPack) return null;
      const size = Number(value);
      return /^\d+$/.test(value) && size >= 2 && size <= 10_000
        ? null
        : 'Enter how many pieces are in one pack, from 2 to 10000.';
    }
    case 'packPrice':
      if (!values.soldByPack) return null;
      if (!value) return 'Enter the price of a whole pack.';
      return parseMoneyInput(value) === null ? MONEY_HINT : null;
    case 'reorderLevel':
      return value && !/^\d{1,6}(\.\d{1,3})?$/.test(value)
        ? 'Enter a number, for example 5, or leave it empty to use the store default.'
        : null;
  }
}

/** The product as sent to the database (insert or update). */
export interface ProductWrite {
  name: string;
  category_id: string | null;
  base_unit: ProductUnit;
  price_minor: number;
  cost_minor: number | null;
  pack_name: string | null;
  pack_size: number | null;
  pack_price_minor: number | null;
  reorder_level: number | null;
  is_favorite: boolean;
  is_active: boolean;
}

export type ProductValidation =
  { ok: true; write: ProductWrite } | { ok: false; errors: Partial<Record<ProductField, string>> };

/** Checks the whole form and converts it to a database write. */
export function validateProduct(values: ProductFormValues): ProductValidation {
  const errors: Partial<Record<ProductField, string>> = {};
  for (const field of PRODUCT_FIELDS) {
    const error = validateProductField(field, values);
    if (error) errors[field] = error;
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  const cost = values.cost.trim();
  const reorder = values.reorderLevel.trim();
  return {
    ok: true,
    write: {
      name: values.name.trim(),
      category_id: values.categoryId || null,
      base_unit: values.baseUnit,
      // Checked above, so these parse.
      price_minor: parseMoneyInput(values.price)!,
      cost_minor: cost ? parseMoneyInput(cost)! : null,
      pack_name: values.soldByPack ? values.packName.trim() : null,
      pack_size: values.soldByPack ? Number(values.packSize.trim()) : null,
      pack_price_minor: values.soldByPack ? parseMoneyInput(values.packPrice)! : null,
      reorder_level: reorder ? Number(reorder) : null,
      is_favorite: values.isFavorite,
      is_active: values.isActive,
    },
  };
}
