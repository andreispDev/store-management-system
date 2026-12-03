import { z } from 'zod';

import { supabase } from '../../lib/supabase';
import {
  movementSchema,
  stockLevelSchema,
  type CorrectionReason,
  type Movement,
  type StockInWrite,
  type StockLevel,
} from './stockSchema';

const LEVEL_COLUMNS = Object.keys(stockLevelSchema.shape).join(', ');
const MOVEMENT_COLUMNS = Object.keys(movementSchema.shape).join(', ');

/** Stock levels of every active, stock-tracked product. */
export async function listStockLevels(): Promise<StockLevel[]> {
  const { data, error } = await supabase.from('stock_levels').select(LEVEL_COLUMNS);
  if (error) throw error;
  return z.array(stockLevelSchema).parse(data);
}

/** The most recent stock changes, newest first; optionally for one product. */
export async function listMovements(
  options: { productId?: string; limit?: number } = {},
): Promise<Movement[]> {
  let query = supabase
    .from('stock_movements')
    .select(MOVEMENT_COLUMNS)
    .order('created_at', { ascending: false })
    .limit(options.limit ?? 200);
  if (options.productId) query = query.eq('product_id', options.productId);
  const { data, error } = await query;
  if (error) throw error;
  return z.array(movementSchema).parse(data);
}

/** Records a restock. A cost also updates the product's cost (done by the database). */
export async function recordStockIn(write: StockInWrite): Promise<void> {
  const { error } = await supabase.from('stock_movements').insert(write);
  if (error) throw error;
}

/** Records stock that left without a sale: expired, damaged, lost or own use. */
export async function recordLoss(
  productId: string,
  baseQuantity: number,
  reason: Exclude<CorrectionReason, 'count_correction'>,
  note: string | null,
): Promise<void> {
  const { error } = await supabase
    .from('stock_movements')
    .insert({ product_id: productId, quantity_delta: -baseQuantity, reason, note });
  if (error) throw error;
}

/**
 * Sets the stock to what was counted on the shelf. The database works out the
 * difference in one step.
 *
 * @returns The change recorded (0 when the count already matched).
 */
export async function correctCount(
  productId: string,
  counted: number,
  note: string,
): Promise<number> {
  const { data, error } = await supabase.rpc('correct_stock_count', {
    p_product_id: productId,
    p_counted: counted,
    p_note: note,
  });
  if (error) throw error;
  return z.number().parse(data);
}
