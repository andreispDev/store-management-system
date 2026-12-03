import { describeStock, formatUnits, pluralizeUnit } from '@sms/shared';
import { useEffect, useId, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router';

import { CategoryTile, IconTile } from '../../components/CategoryTile';
import { Icon } from '../../components/Icon';
import { listCategories, listProducts } from '../products/productsApi';
import { toTingiProduct, type Category, type Product } from '../products/productSchema';
import { listStockLevels } from './stockApi';
import { stockStatus, type StockLevel, type StockStatus } from './stockSchema';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; rows: StockRow[]; categories: Map<string, Category> };

/** A stock level with its product. */
export interface StockRow {
  level: StockLevel;
  product: Product;
  status: StockStatus;
}

const STATUS_LABELS: Record<StockStatus, string> = {
  out: 'Out of stock',
  low: 'Low',
  ok: 'In stock',
};

/** Out of stock first, then low, then the rest; by name within each. */
const STATUS_ORDER: Record<StockStatus, number> = { out: 0, low: 1, ok: 2 };

/**
 * The "Bibilhin" (to buy) list as plain text, ready to share to Messenger or Viber.
 *
 * @example
 * "Bibilhin
 *  • Coke Mismo 290ml: 4 bottles left
 *  • Datu Puti Vinegar Sachet: out of stock"
 */
export function shoppingListText(rows: StockRow[]): string {
  const lines = rows
    .filter((row) => row.status !== 'ok')
    .map((row) => {
      const left =
        row.status === 'out'
          ? 'out of stock'
          : `${describeStock(row.level.quantity_on_hand, toTingiProduct(row.product))} left`;
      return `• ${row.product.name}: ${left}`;
    });
  return ['Bibilhin', ...lines].join('\n');
}

/**
 * Stock → what's on the shelf, what's running low, and the shopping list.
 * Stock is changed only with "Stock in" and "Correct stock", which keep a history.
 */
export function StockPage() {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [lowOnly, setLowOnly] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const location = useLocation();
  const savedMessage = (location.state as { message?: string } | null)?.message;
  const filterName = useId();

  useEffect(() => {
    let cancelled = false;
    Promise.all([listStockLevels(), listProducts(), listCategories()]).then(
      ([levels, products, categories]) => {
        if (cancelled) return;
        const productsById = new Map(products.map((p) => [p.id, p]));
        const rows = levels
          .flatMap((level) => {
            const product = productsById.get(level.product_id);
            return product ? [{ level, product, status: stockStatus(level) }] : [];
          })
          .sort(
            (a, b) =>
              STATUS_ORDER[a.status] - STATUS_ORDER[b.status] ||
              a.product.name.localeCompare(b.product.name),
          );
        setLoad({ status: 'ready', rows, categories: new Map(categories.map((c) => [c.id, c])) });
      },
      (error: unknown) => {
        if (cancelled) return;
        console.error('Could not load stock', error);
        setLoad({ status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const counts = useMemo(() => {
    const rows = load.status === 'ready' ? load.rows : [];
    return {
      total: rows.length,
      low: rows.filter((r) => r.status === 'low').length,
      out: rows.filter((r) => r.status === 'out').length,
    };
  }, [load]);

  if (load.status === 'loading') return <p role="status">Loading stock…</p>;
  if (load.status === 'error') {
    return (
      <section aria-labelledby="stock-title">
        <h1 id="stock-title">Stock</h1>
        <p role="alert">
          Couldn't load the stock. Check your internet connection and reload the page.
        </p>
      </section>
    );
  }

  const visible = lowOnly ? load.rows.filter((row) => row.status !== 'ok') : load.rows;
  const toBuy = counts.low + counts.out;

  async function shareList() {
    if (load.status !== 'ready') return;
    const text = shoppingListText(load.rows);
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Bibilhin', text });
        setShareStatus('');
      } else {
        await navigator.clipboard.writeText(text);
        setShareStatus('Shopping list copied');
      }
    } catch (error) {
      // Closing the share sheet isn't an error worth showing.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setShareStatus("Couldn't share the list. Try again.");
    }
  }

  return (
    <section aria-labelledby="stock-title" className="stock">
      <div className="page-header">
        <h1 id="stock-title">Stock</h1>
        <Link to="/stock/history" className="button ghost">
          <Icon name="history" />
          History
        </Link>
        <Link to="/stock/correct" className="button">
          <Icon name="edit" />
          Correct stock
        </Link>
        <Link to="/stock/in" className="button primary">
          <Icon name="add" />
          Stock in
        </Link>
      </div>

      <p role="status" className="status-line save-ok">
        {(savedMessage || shareStatus) && (
          <>
            <Icon name="success" size={18} />
            {shareStatus || savedMessage}
          </>
        )}
      </p>

      {load.rows.length === 0 ? (
        <div className="empty">
          <IconTile name="stockActive" color="orange" size={48} />
          <p>
            No products to track yet. <Link to="/products/new">Add a product</Link>, then use Stock
            in.
          </p>
        </div>
      ) : (
        <>
          <dl className="stat-row">
            <div className="stat">
              <dt>Products</dt>
              <dd>{counts.total}</dd>
            </div>
            <div className={counts.low ? 'stat stat-warn' : 'stat'}>
              <dt>Running low</dt>
              <dd>{counts.low}</dd>
            </div>
            <div className={counts.out ? 'stat stat-bad' : 'stat'}>
              <dt>Out of stock</dt>
              <dd>{counts.out}</dd>
            </div>
          </dl>

          <div className="toolbar">
            <div className="segmented" role="radiogroup" aria-label="Show">
              <label className="segment">
                <input
                  type="radio"
                  name={filterName}
                  checked={!lowOnly}
                  onChange={() => setLowOnly(false)}
                />
                All products
              </label>
              <label className="segment">
                <input
                  type="radio"
                  name={filterName}
                  checked={lowOnly}
                  onChange={() => setLowOnly(true)}
                />
                To buy ({toBuy})
              </label>
            </div>
            <button type="button" onClick={() => void shareList()} disabled={toBuy === 0}>
              <Icon name="share" />
              Share shopping list
            </button>
          </div>

          {visible.length === 0 ? (
            <div className="empty">
              <IconTile name="success" color="green" size={48} />
              <p>Nothing to buy. Everything is above its low-stock level.</p>
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="stock-caption"
              className="table-wrapper"
            >
              <table className="products-table">
                <caption id="stock-caption" className="visually-hidden">
                  Stock levels
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">On hand</th>
                    <th scope="col">Low at</th>
                    <th scope="col">Status</th>
                    <th scope="col">
                      <span className="visually-hidden">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map(({ level, product, status }) => {
                    const category = load.categories.get(product.category_id ?? '');
                    return (
                      <tr key={product.id}>
                        <th scope="row">
                          <span className="category-chip">
                            {category && (
                              <CategoryTile icon={category.icon} color={category.color} size={24} />
                            )}
                            {product.name}
                          </span>
                        </th>
                        <td data-label="On hand" className="price">
                          {describeStock(level.quantity_on_hand, toTingiProduct(product))}
                        </td>
                        <td data-label="Low at" className="price">
                          {formatUnits(level.reorder_level, product.base_unit)}
                        </td>
                        <td data-label="Status">
                          <span className={`badge badge-${status}`}>{STATUS_LABELS[status]}</span>
                        </td>
                        <td>
                          <Link
                            to={`/stock/in?product=${product.id}`}
                            className="button ghost"
                            aria-label={`Stock in ${product.name}`}
                          >
                            <Icon name="add" />
                            <span aria-hidden="true">Stock in</span>
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p className="hint stock-note">
            Stock is counted in {pluralizeUnit('piece')} (sticks, sachets…). Change it with Stock in
            or Correct stock, so every change is in the history.
          </p>
        </>
      )}
    </section>
  );
}
