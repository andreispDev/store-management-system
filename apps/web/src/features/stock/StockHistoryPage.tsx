import { formatPeso, formatUnits } from '@sms/shared';
import { useEffect, useId, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { IconTile } from '../../components/CategoryTile';
import { Icon } from '../../components/Icon';
import { listProducts } from '../products/productsApi';
import type { Product } from '../products/productSchema';
import { listMovements } from './stockApi';
import { formatStoreTime, REASON_LABELS, type Movement } from './stockSchema';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; movements: Movement[]; products: Map<string, Product> };

/** How many of the latest changes to show. */
const LIMIT = 200;

/**
 * Stock → History: every change to stock, newest first (the ledger). Nothing here
 * can be edited; a mistake is fixed with another Stock in or Correct stock.
 * `?product=<id>` shows one product.
 */
export function StockHistoryPage() {
  const [params, setParams] = useSearchParams();
  const productFilter = params.get('product') ?? '';
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const filterId = useId();

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      listMovements({ productId: productFilter || undefined, limit: LIMIT }),
      listProducts(),
    ]).then(
      ([movements, products]) => {
        if (!cancelled) {
          setLoad({
            status: 'ready',
            movements,
            products: new Map(products.map((p) => [p.id, p])),
          });
        }
      },
      (error: unknown) => {
        if (cancelled) return;
        console.error('Could not load stock history', error);
        setLoad({ status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [productFilter]);

  return (
    <section aria-labelledby="history-title" className="stock-history">
      <Link to="/stock" className="back-link">
        <Icon name="back" size={18} />
        Stock
      </Link>
      <h1 id="history-title">Stock history</h1>

      {load.status === 'loading' && <p role="status">Loading history…</p>}
      {load.status === 'error' && (
        <p role="alert">
          Couldn't load the history. Check your internet connection and reload the page.
        </p>
      )}

      {load.status === 'ready' && (
        <>
          <div className="filters">
            <div className="field">
              <label htmlFor={filterId}>Product</label>
              <select
                id={filterId}
                value={productFilter}
                onChange={(event) =>
                  setParams(event.target.value ? { product: event.target.value } : {}, {
                    replace: true,
                  })
                }
              >
                <option value="">All products</option>
                {[...load.products.values()]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {load.movements.length === 0 ? (
            <div className="empty">
              <IconTile name="historyActive" color="orange" size={48} />
              <p>No stock changes yet. They appear here after a Stock in or a correction.</p>
            </div>
          ) : (
            <>
              <p className="result-count">
                {load.movements.length === LIMIT
                  ? `Showing the latest ${LIMIT} changes`
                  : `${load.movements.length} changes`}
              </p>
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="history-caption"
                className="table-wrapper"
              >
                <table className="products-table">
                  <caption id="history-caption" className="visually-hidden">
                    Stock changes, newest first
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">When</th>
                      <th scope="col">Product</th>
                      <th scope="col">Change</th>
                      <th scope="col">Reason</th>
                      <th scope="col">Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {load.movements.map((m) => {
                      const product = load.products.get(m.product_id);
                      const unit = product?.base_unit ?? 'piece';
                      const amount = formatUnits(Math.abs(m.quantity_delta), unit);
                      return (
                        <tr key={m.id}>
                          <th scope="row" className="nowrap">
                            {formatStoreTime(m.created_at)}
                          </th>
                          <td data-label="Product">{product?.name ?? 'Unknown product'}</td>
                          <td data-label="Change" className="price">
                            <span className={m.quantity_delta > 0 ? 'delta-up' : 'delta-down'}>
                              {m.quantity_delta > 0 ? '+' : '−'}
                              {amount}
                            </span>
                          </td>
                          <td data-label="Reason">
                            <span className={`badge badge-reason-${m.reason}`}>
                              {REASON_LABELS[m.reason]}
                            </span>
                          </td>
                          <td
                            data-label="Note"
                            className={m.note || m.unit_cost_minor ? undefined : 'empty-cell'}
                          >
                            {[
                              m.note,
                              m.unit_cost_minor != null
                                ? `New cost ${formatPeso(m.unit_cost_minor)}`
                                : null,
                            ]
                              .filter(Boolean)
                              .join(' · ') || <span className="muted">—</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
