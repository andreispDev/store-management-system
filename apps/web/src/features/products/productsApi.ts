import { z } from 'zod';

import { supabase } from '../../lib/supabase';
import type { CategoryLook } from './categoryLook';
import {
  CATEGORY_COLUMNS,
  categorySchema,
  PRODUCT_COLUMNS,
  productSchema,
  type Category,
  type Product,
  type ProductWrite,
} from './productSchema';

/**
 * Database errors the product form can explain to the Owner.
 * 23505 = unique violation (a product or category with that name already exists).
 */
export function isDuplicateNameError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';
}

/** All products, active and inactive, sorted by name. A small store has a few hundred at most. */
export async function listProducts(): Promise<Product[]> {
  const { data, error } = await supabase.from('products').select(PRODUCT_COLUMNS).order('name');
  if (error) throw error;
  return z.array(productSchema).parse(data);
}

/** One product, or null if it doesn't exist. */
export async function getProduct(id: string): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select(PRODUCT_COLUMNS)
    .eq('id', id)
    .maybeSingle();
  if (error) throw error;
  return data === null ? null : productSchema.parse(data);
}

/** Adds a product and returns it as stored. */
export async function createProduct(write: ProductWrite): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert(write)
    .select(PRODUCT_COLUMNS)
    .single();
  if (error) throw error;
  return productSchema.parse(data);
}

/** Saves changes to a product. Price changes are recorded in price history by the database. */
export async function updateProduct(id: string, write: ProductWrite): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update(write)
    .eq('id', id)
    .select(PRODUCT_COLUMNS)
    .single();
  if (error) throw error;
  return productSchema.parse(data);
}

/** All categories in display order. */
export async function listCategories(): Promise<Category[]> {
  const { data, error } = await supabase
    .from('categories')
    .select(CATEGORY_COLUMNS)
    .order('sort_order')
    .order('name');
  if (error) throw error;
  return z.array(categorySchema).parse(data);
}

/** Adds a category at the end of the list, with its icon and color. */
export async function createCategory(
  name: string,
  sortOrder: number,
  look: CategoryLook,
): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert({ name, sort_order: sortOrder, icon: look.icon, color: look.color })
    .select(CATEGORY_COLUMNS)
    .single();
  if (error) throw error;
  return categorySchema.parse(data);
}

/** Renames, reorders, recolors or (de)activates a category. */
export async function updateCategory(
  id: string,
  patch: Partial<Pick<Category, 'name' | 'sort_order' | 'is_active' | 'icon' | 'color'>>,
): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .update(patch)
    .eq('id', id)
    .select(CATEGORY_COLUMNS)
    .single();
  if (error) throw error;
  return categorySchema.parse(data);
}
