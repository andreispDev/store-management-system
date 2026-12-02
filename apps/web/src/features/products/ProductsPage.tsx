import { formatPeso } from '@sms/shared';
import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { listCategories, listProducts } from './productsApi';
import type { Category, Product } from './productSchema';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; products: Product[]; categories: Category[] };

/** Category filter values besides a category id. */
const ALL = 'all';
const NONE = 'none';

/**
 * Products → the list of everything the store sells, with search and filters.
 *
 * The table follows Modern Web Guidance (responsive-table): a captioned table in a
 * scrollable, keyboard-focusable region, product names as row headers, and a
 * stacked card layout on narrow screens.
 */
export function ProductsPage() {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState(ALL);
  const [showInactive, setShowInactive] = useState(false);
  const location = useLocation();
  const savedMessage = (location.state as { message?: string } | null)?.message;
  const searchId = useId();
  const categoryId = useId();
  const inactiveId = useId();

  useEffect(() => {
    let cancelled = false;
    Promise.all([listProducts(), listCategories()]).then(
      ([products, categories]) => {
        if (!cancelled) setLoad({ status: 'ready', products, categories });
      },
      (error: unknown) => {
        if (cancelled) return;
        console.error('Could not load products', error);
        setLoad({ status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const categoryNames = useMemo(
    () => new Map(load.status === 'ready' ? load.categories.map((c) => [c.id, c.name]) : []),
    [load],
  );

  const visible = useMemo(() => {
    if (load.status !== 'ready') return [];
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return load.products.filter(
      (product) =>
        (showInactive || product.is_active) &&
        (categoryFilter === ALL ||
          (categoryFilter === NONE
            ? product.category_id === null
            : product.category_id === categoryFilter)) &&
        words.every((word) => product.name.toLowerCase().includes(word)),
    );
  }, [load, query, categoryFilter, showInactive]);

  if (load.status === 'loading') return <p role="status">Loading products…</p>;
  if (load.status === 'error') {
    return (
      <section aria-labelledby="products-title">
        <h1 id="products-title">Products</h1>
        <p role="alert">
          Couldn't load the products. Check your internet connection and reload the page.
        </p>
      </section>
    );
  }

  const total = load.products.filter((p) => showInactive || p.is_active).length;

  return (
    <section aria-labelledby="products-title" className="products">
      <div className="page-header">
        <h1 id="products-title">Products</h1>
        <Link to="/products/categories" className="button">
          Categories
        </Link>
        <Link to="/products/new" className="button primary">
          Add product
        </Link>
      </div>

      <p role="status" className="save-ok">
        {savedMessage ?? ''}
      </p>

      {load.products.length === 0 ? (
        <p>
          No products yet. <Link to="/products/new">Add your first product</Link> to start selling.
        </p>
      ) : (
        <>
          <search className="filters">
            <form onSubmit={(event) => event.preventDefault()}>
              <div className="field">
                <label htmlFor={searchId}>Search</label>
                <input
                  id={searchId}
                  type="search"
                  name="q"
                  value={query}
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="search"
                  onChange={(event) => setQuery(event.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor={categoryId}>Category</label>
                <select
                  id={categoryId}
                  name="category"
                  value={categoryFilter}
                  onChange={(event) => setCategoryFilter(event.target.value)}
                >
                  <option value={ALL}>All categories</option>
                  {load.categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                      {category.is_active ? '' : ' (hidden)'}
                    </option>
                  ))}
                  <option value={NONE}>No category</option>
                </select>
              </div>
              <div className="checkbox-field">
                <input
                  id={inactiveId}
                  type="checkbox"
                  name="inactive"
                  checked={showInactive}
                  onChange={(event) => setShowInactive(event.target.checked)}
                />
                <label htmlFor={inactiveId}>Show inactive products</label>
              </div>
            </form>
          </search>

          <p aria-live="polite" className="hint">
            Showing {visible.length} of {total} products
          </p>

          {visible.length === 0 ? (
            <p>No products match. Try a different search or category.</p>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="products-caption"
              className="table-wrapper"
            >
              <table className="products-table">
                <caption id="products-caption" className="visually-hidden">
                  Products
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">Category</th>
                    <th scope="col">Price</th>
                    <th scope="col">Pack (tingi)</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((product) => (
                    <tr key={product.id}>
                      <th scope="row">
                        <Link to={`/products/${product.id}`}>{product.name}</Link>
                        {product.is_favorite && (
                          <span className="tag">
                            <span aria-hidden="true">★ </span>Favorite
                          </span>
                        )}
                      </th>
                      <td data-label="Category">
                        {product.category_id
                          ? (categoryNames.get(product.category_id) ?? '—')
                          : '—'}
                      </td>
                      <td data-label="Price" className="number">
                        {formatPeso(product.price_minor)} / {product.base_unit}
                      </td>
                      <td data-label="Pack (tingi)" className="number">
                        {product.pack_size !== null && product.pack_price_minor !== null
                          ? `${formatPeso(product.pack_price_minor)} / ${product.pack_name} of ${product.pack_size}`
                          : '—'}
                      </td>
                      <td data-label="Status">{product.is_active ? 'Active' : 'Inactive'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </section>
  );
}
