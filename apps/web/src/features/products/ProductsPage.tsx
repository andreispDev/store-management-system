import { formatPeso } from '@sms/shared';
import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { CategoryTile } from '../../components/CategoryTile';
import { Icon } from '../../components/Icon';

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

  const categoriesById = useMemo(
    () => new Map(load.status === 'ready' ? load.categories.map((c) => [c.id, c]) : []),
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
          <Icon name="categories" />
          Categories
        </Link>
        <Link to="/products/new" className="button primary">
          <Icon name="add" />
          Add product
        </Link>
      </div>

      <p role="status" className="status-line save-ok">
        {savedMessage && (
          <>
            <Icon name="success" size={18} />
            {savedMessage}
          </>
        )}
      </p>

      {load.products.length === 0 ? (
        <div className="empty">
          <Icon name="products" size={24} />
          <p>
            No products yet. <Link to="/products/new">Add your first product</Link> to start
            selling.
          </p>
        </div>
      ) : (
        <>
          <search className="filters">
            <form onSubmit={(event) => event.preventDefault()}>
              <div className="field">
                <label htmlFor={searchId}>Search</label>
                <div className="search-input">
                  <Icon name="search" size={18} />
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

          <p aria-live="polite" className="result-count">
            Showing {visible.length} of {total} products
          </p>

          {visible.length === 0 ? (
            <div className="empty">
              <Icon name="search" size={24} />
              <p>No products match. Try a different search or category.</p>
            </div>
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
                        <span className="product-name">
                          <Link to={`/products/${product.id}`}>{product.name}</Link>
                          {product.is_favorite && (
                            <Icon
                              name="favoriteOn"
                              size={16}
                              label="Favorite"
                              className="favorite-mark"
                            />
                          )}
                        </span>
                      </th>
                      <td data-label="Category">
                        <CategoryChip category={categoriesById.get(product.category_id ?? '')} />
                      </td>
                      <td data-label="Price" className="price">
                        {formatPeso(product.price_minor)}
                        <span className="per"> / {product.base_unit}</span>
                      </td>
                      <td
                        data-label="Pack (tingi)"
                        className={product.pack_size === null ? 'price empty-cell' : 'price'}
                      >
                        {product.pack_size !== null && product.pack_price_minor !== null ? (
                          <>
                            {formatPeso(product.pack_price_minor)}
                            <span className="per">
                              {' '}
                              / {product.pack_name} of {product.pack_size}
                            </span>
                          </>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td
                        data-label="Status"
                        className={product.is_active ? 'empty-cell' : 'status-inactive'}
                      >
                        {product.is_active ? 'Active' : 'Inactive'}
                      </td>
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

/** A category's colored icon and name, or a dash when the product has none. */
function CategoryChip({ category }: { category: Category | undefined }) {
  if (!category) return <span className="muted">—</span>;
  return (
    <span className="category-chip">
      <CategoryTile icon={category.icon} color={category.color} size={24} />
      {category.name}
    </span>
  );
}
