import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { listCategories, listProducts } from '../products/productsApi';
import type { Category, Product } from '../products/productSchema';
import {
  correctCount,
  listMovements,
  listStockLevels,
  recordLoss,
  recordStockIn,
} from './stockApi';
import { StockFormPage } from './StockFormPage';
import { StockHistoryPage } from './StockHistoryPage';
import { shoppingListText, StockPage, type StockRow } from './StockPage';

// The API modules are fully mocked: the real ones need Supabase settings, which CI doesn't have.
vi.mock('./stockApi', () => ({
  listStockLevels: vi.fn(),
  listMovements: vi.fn(),
  recordStockIn: vi.fn(),
  recordLoss: vi.fn(),
  correctCount: vi.fn(),
}));
vi.mock('../products/productsApi', () => ({
  listProducts: vi.fn(),
  listCategories: vi.fn(),
}));

const drinks: Category = {
  id: 'c1',
  name: 'Drinks',
  sort_order: 1,
  is_active: true,
  icon: 'bottle',
  color: 'sky',
};
const base: Product = {
  id: '',
  name: '',
  category_id: 'c1',
  base_unit: 'piece',
  price_minor: 1_000,
  cost_minor: 800,
  pack_name: null,
  pack_size: null,
  pack_price_minor: null,
  reorder_level: null,
  is_favorite: false,
  is_active: true,
};
const cola: Product = { ...base, id: 'p1', name: 'Coke Mismo', base_unit: 'bottle' };
const cigarettes: Product = {
  ...base,
  id: 'p2',
  name: 'Marlboro Red',
  base_unit: 'stick',
  pack_name: 'pack',
  pack_size: 20,
  pack_price_minor: 18_000,
};
const vinegar: Product = { ...base, id: 'p3', name: 'Datu Puti', base_unit: 'sachet' };

const level = (product_id: string, quantity_on_hand: number, is_low: boolean) => ({
  product_id,
  quantity_on_hand,
  reorder_level: 5,
  is_low,
  updated_at: null,
});

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/stock" element={<StockPage />} />
        <Route path="/stock/in" element={<StockFormPage mode="in" />} />
        <Route path="/stock/correct" element={<StockFormPage mode="correct" />} />
        <Route path="/stock/history" element={<StockHistoryPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(listProducts).mockResolvedValue([cola, cigarettes, vinegar]);
  vi.mocked(listCategories).mockResolvedValue([drinks]);
  vi.mocked(listStockLevels).mockResolvedValue([
    level('p1', 4, true),
    level('p2', 63, false),
    level('p3', 0, true),
  ]);
  vi.mocked(recordStockIn).mockResolvedValue();
  vi.mocked(recordLoss).mockResolvedValue();
  vi.mocked(correctCount).mockResolvedValue(-13);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function rowNames() {
  return within(screen.getByRole('table'))
    .getAllByRole('rowheader')
    .map((cell) => cell.textContent);
}

describe('StockPage', () => {
  it('lists stock with out of stock and low first, in packs and pieces', async () => {
    renderAt('/stock');
    await screen.findByRole('table');
    expect(rowNames()).toEqual(['Datu Puti', 'Coke Mismo', 'Marlboro Red']);
    const cells = screen.getAllByRole('cell').map((cell) => cell.textContent);
    expect(cells).toContain('3 packs + 3 sticks');
    expect(cells).toContain('4 bottles');
    expect(within(screen.getByRole('table')).getByText('Out of stock')).toBeTruthy();
  });

  it('shows only what to buy', async () => {
    renderAt('/stock');
    fireEvent.click(await screen.findByRole('radio', { name: 'To buy (2)' }));
    expect(rowNames()).toEqual(['Datu Puti', 'Coke Mismo']);
  });

  it('builds a shopping list to share', () => {
    const rows: StockRow[] = [
      { level: level('p3', 0, true), product: vinegar, status: 'out' },
      { level: level('p1', 4, true), product: cola, status: 'low' },
      { level: level('p2', 63, false), product: cigarettes, status: 'ok' },
    ];
    expect(shoppingListText(rows)).toBe(
      'Bibilhin\n• Datu Puti: out of stock\n• Coke Mismo: 4 bottles left',
    );
  });
});

describe('Stock in', () => {
  it('adds packs as pieces with a new cost per pack', async () => {
    renderAt('/stock/in?product=p2');
    expect(await screen.findByText('3 packs + 3 sticks')).toBeTruthy();
    fireEvent.change(screen.getByRole('combobox', { name: 'Count in' }), {
      target: { value: 'pack' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /How many packs to add/ }), {
      target: { value: '2' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /New cost per pack/ }), {
      target: { value: '170' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add stock' }));

    await vi.waitFor(() =>
      expect(recordStockIn).toHaveBeenCalledWith({
        product_id: 'p2',
        quantity_delta: 40,
        reason: 'stock_in',
        unit_cost_minor: 850,
        note: null,
      }),
    );
  });

  it('asks for a product and a quantity', async () => {
    renderAt('/stock/in');
    fireEvent.click(await screen.findByRole('button', { name: 'Add stock' }));
    expect(screen.getByText('Choose a product.')).toBeTruthy();
    expect(recordStockIn).not.toHaveBeenCalled();
  });
});

describe('Correct stock', () => {
  it('records expired stock as a loss', async () => {
    renderAt('/stock/correct?product=p1');
    await screen.findByText('4 bottles');
    fireEvent.change(screen.getByRole('textbox', { name: /How many bottles to remove/ }), {
      target: { value: '2' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save change' }));
    await vi.waitFor(() => expect(recordLoss).toHaveBeenCalledWith('p1', 2, 'expired', null));
  });

  it('sets the stock to a recount, which needs a reason', async () => {
    renderAt('/stock/correct?product=p2');
    await screen.findByText('3 packs + 3 sticks');
    fireEvent.click(screen.getByRole('radio', { name: /Recount/ }));
    fireEvent.change(screen.getByRole('textbox', { name: /Counted on the shelf/ }), {
      target: { value: '50' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save change' }));
    expect(await screen.findByText(/Say why/)).toBeTruthy();
    expect(correctCount).not.toHaveBeenCalled();

    fireEvent.change(screen.getByRole('textbox', { name: /Why/ }), {
      target: { value: 'Counted the shelf' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save change' }));
    await vi.waitFor(() =>
      expect(correctCount).toHaveBeenCalledWith('p2', 50, 'Counted the shelf'),
    );
  });
});

describe('StockHistoryPage', () => {
  it('shows each change with a sign, reason and note', async () => {
    vi.mocked(listMovements).mockResolvedValue([
      {
        id: 'm2',
        product_id: 'p2',
        quantity_delta: 40,
        reason: 'stock_in',
        unit_cost_minor: 850,
        note: 'Puregold',
        created_at: '2026-12-03T06:30:00Z',
      },
      {
        id: 'm1',
        product_id: 'p1',
        quantity_delta: -2,
        reason: 'expired',
        unit_cost_minor: null,
        note: null,
        created_at: '2026-12-02T06:30:00Z',
      },
    ]);
    renderAt('/stock/history');
    await screen.findByRole('table');
    const cells = screen.getAllByRole('cell').map((cell) => cell.textContent);
    expect(cells).toContain('+40 sticks');
    expect(cells).toContain('−2 bottles');
    expect(cells).toContain('Puregold · New cost ₱8.50');
    expect(screen.getByText('Expired')).toBeTruthy();
  });
});
