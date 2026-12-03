import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CategoriesPage, validateCategoryName } from './CategoriesPage';
import { ProductFormPage } from './ProductFormPage';
import {
  createCategory,
  createProduct,
  getProduct,
  listCategories,
  listProducts,
  updateCategory,
  updateProduct,
} from './productsApi';
import type * as productsApiModule from './productsApi';
import type { Category, Product } from './productSchema';
import { ProductsPage } from './ProductsPage';

vi.mock('./productsApi', async (importOriginal) => ({
  isDuplicateNameError: (await importOriginal<typeof productsApiModule>()).isDuplicateNameError,
  listProducts: vi.fn(),
  getProduct: vi.fn(),
  createProduct: vi.fn(),
  updateProduct: vi.fn(),
  listCategories: vi.fn(),
  createCategory: vi.fn(),
  updateCategory: vi.fn(),
}));

const drinks: Category = {
  id: 'c1',
  name: 'Drinks',
  sort_order: 1,
  is_active: true,
  icon: 'bottle',
  color: 'sky',
};
const smokes: Category = {
  id: 'c2',
  name: 'Cigarettes',
  sort_order: 2,
  is_active: true,
  icon: 'fire',
  color: 'slate',
};

const cola: Product = {
  id: 'p1',
  name: 'Coke Mismo',
  category_id: 'c1',
  base_unit: 'bottle',
  price_minor: 2_000,
  cost_minor: 1_650,
  pack_name: null,
  pack_size: null,
  pack_price_minor: null,
  reorder_level: null,
  is_favorite: true,
  is_active: true,
};
const cigarettes: Product = {
  ...cola,
  id: 'p2',
  name: 'Marlboro Red',
  category_id: 'c2',
  base_unit: 'stick',
  price_minor: 1_000,
  pack_name: 'pack',
  pack_size: 20,
  pack_price_minor: 18_000,
  is_favorite: false,
};
const oldSoap: Product = {
  ...cola,
  id: 'p3',
  name: 'Old Soap',
  category_id: null,
  is_active: false,
};

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/products" element={<ProductsPage />} />
        <Route path="/products/new" element={<ProductFormPage />} />
        <Route path="/products/categories" element={<CategoriesPage />} />
        <Route path="/products/:id" element={<ProductFormPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.mocked(listProducts).mockResolvedValue([cola, cigarettes, oldSoap]);
  vi.mocked(listCategories).mockResolvedValue([drinks, smokes]);
  vi.mocked(getProduct).mockResolvedValue(cigarettes);
  vi.mocked(createProduct).mockImplementation((write) => Promise.resolve({ id: 'new', ...write }));
  vi.mocked(updateProduct).mockImplementation((id, write) => Promise.resolve({ id, ...write }));
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

/** Product names shown as row headers in the table. */
function rowNames() {
  const table = screen.getByRole('table');
  return within(table)
    .getAllByRole('rowheader')
    .map((cell) => within(cell).getByRole('link').textContent);
}

describe('ProductsPage', () => {
  it('lists active products with prices and packs', async () => {
    renderAt('/products');
    await screen.findByRole('table');
    expect(rowNames()).toEqual(['Coke Mismo', 'Marlboro Red']);
    // Prices are split into a figure and a muted unit, so compare whole cells.
    const cells = screen.getAllByRole('cell').map((cell) => cell.textContent);
    expect(cells).toContain('₱10.00 / stick');
    expect(cells).toContain('₱180.00 / pack of 20');
    expect(screen.getByText('Showing 2 of 2 products')).toBeTruthy();
  });

  it('filters by search words, category and inactive products', async () => {
    renderAt('/products');
    await screen.findByRole('table');

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), {
      target: { value: 'red marl' },
    });
    expect(rowNames()).toEqual(['Marlboro Red']);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search' }), { target: { value: '' } });
    fireEvent.change(screen.getByRole('combobox', { name: 'Category' }), {
      target: { value: 'c1' },
    });
    expect(rowNames()).toEqual(['Coke Mismo']);

    fireEvent.change(screen.getByRole('combobox', { name: 'Category' }), {
      target: { value: 'none' },
    });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Show inactive products' }));
    expect(rowNames()).toEqual(['Old Soap']);
  });

  it('invites the Owner to add the first product when there are none', async () => {
    vi.mocked(listProducts).mockResolvedValue([]);
    renderAt('/products');
    expect(await screen.findByRole('link', { name: 'Add your first product' })).toBeTruthy();
  });
});

describe('ProductFormPage', () => {
  it('adds a tingi product and returns to the list with a message', async () => {
    renderAt('/products/new');
    const name = await screen.findByRole('textbox', { name: /Product name/ });
    fireEvent.change(name, { target: { value: 'Kopiko Black' } });
    fireEvent.change(screen.getByRole('combobox', { name: /Sold by the/ }), {
      target: { value: 'sachet' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /Price per sachet/ }), {
      target: { value: '8' },
    });
    fireEvent.click(screen.getByRole('checkbox', { name: 'Also sold as a whole pack' }));
    fireEvent.change(screen.getByRole('textbox', { name: /Pack name/ }), {
      target: { value: 'strip' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /Sachets per pack/ }), {
      target: { value: '10' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /Pack price/ }), {
      target: { value: '75' },
    });
    expect(screen.getByText(/the pack saves the customer ₱5.00/)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Add product' }));

    expect(await screen.findByText('Kopiko Black added')).toBeTruthy();
    expect(createProduct).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Kopiko Black',
        base_unit: 'sachet',
        price_minor: 800,
        pack_name: 'strip',
        pack_size: 10,
        pack_price_minor: 7_500,
      }),
    );
  });

  it('edits an existing product', async () => {
    renderAt('/products/p2');
    const price = await screen.findByRole('textbox', { name: /Price per stick/ });
    expect((price as HTMLInputElement).value).toBe('10.00');
    fireEvent.change(price, { target: { value: '11' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Marlboro Red saved')).toBeTruthy();
    expect(updateProduct).toHaveBeenCalledWith(
      'p2',
      expect.objectContaining({ price_minor: 1_100 }),
    );
  });

  it('does not save with missing fields and focuses the first problem', async () => {
    renderAt('/products/new');
    const name = await screen.findByRole('textbox', { name: /Product name/ });
    fireEvent.click(screen.getByRole('button', { name: 'Add product' }));
    expect(createProduct).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(name);
    expect(name.getAttribute('aria-invalid')).toBe('true');
  });

  it('explains a duplicate name', async () => {
    vi.mocked(createProduct).mockRejectedValue({ code: '23505' });
    renderAt('/products/new');
    fireEvent.change(await screen.findByRole('textbox', { name: /Product name/ }), {
      target: { value: 'Coke Mismo' },
    });
    fireEvent.change(screen.getByRole('textbox', { name: /Price per piece/ }), {
      target: { value: '20' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add product' }));
    expect(await screen.findByText(/A product with this name already exists/)).toBeTruthy();
  });

  it('says so when the product does not exist', async () => {
    vi.mocked(getProduct).mockResolvedValue(null);
    renderAt('/products/missing');
    expect((await screen.findByRole('alert')).textContent).toBe("This product doesn't exist.");
  });
});

describe('CategoriesPage', () => {
  it('adds a category at the end of the list', async () => {
    vi.mocked(createCategory).mockResolvedValue({
      id: 'c3',
      name: 'Snacks',
      sort_order: 3,
      is_active: true,
      icon: 'cookie',
      color: 'amber',
    });
    renderAt('/products/categories');
    fireEvent.change(await screen.findByRole('textbox', { name: 'New category' }), {
      target: { value: 'Snacks' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Add category' }));
    expect(await screen.findByText('Snacks added')).toBeTruthy();
    // The icon and color are suggested from the name.
    expect(createCategory).toHaveBeenCalledWith('Snacks', 3, { icon: 'cookie', color: 'amber' });
  });

  it('changes a category icon from its picker', async () => {
    vi.mocked(updateCategory).mockImplementation((id, patch) =>
      Promise.resolve({ ...drinks, ...patch, id }),
    );
    renderAt('/products/categories');
    // Open the Drinks row's picker (a <details>), then pick the coffee cup there.
    const summary = (await screen.findByLabelText('Change icon and color for Drinks')).closest(
      'details',
    )!;
    summary.open = true;
    fireEvent.click(within(summary).getByRole('radio', { name: 'Coffee and hot drinks' }));
    expect(updateCategory).toHaveBeenCalledWith('c1', { icon: 'coffee' });
    expect(await screen.findByText('Drinks updated')).toBeTruthy();
  });

  it('checks names', () => {
    expect(validateCategoryName(' ', [])).toBe('Enter a category name.');
    expect(validateCategoryName('drinks', [drinks])).toBe(
      'A category with this name already exists.',
    );
    expect(validateCategoryName('Snacks', [drinks])).toBeNull();
  });
});
