/**
 * Database errors the product and category forms can explain to the Owner.
 * Kept apart from productsApi.ts (which needs Supabase settings) so tests can use it as is.
 *
 * 23505 = unique violation: a product or category with that name already exists.
 */
export function isDuplicateNameError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === '23505';
}
