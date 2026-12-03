import { describeStock, formatPeso, pluralizeUnit, toBaseQuantity, type SoldAs } from '@sms/shared';
import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';

import { SectionTitle } from '../../components/CategoryTile';
import { SelectInput, TextInput } from '../../components/FormFields';
import { Icon } from '../../components/Icon';
import { focusFirstError } from '../../components/useFormErrors';
import { listCategories, listProducts } from '../products/productsApi';
import { toTingiProduct, type Category, type Product } from '../products/productSchema';
import { correctCount, listStockLevels, recordLoss, recordStockIn } from './stockApi';
import {
  CORRECTION_REASONS,
  parseQuantity,
  quantityHint,
  REASON_LABELS,
  validateStockIn,
  type CorrectionReason,
  type StockLevel,
} from './stockSchema';

type Mode = 'in' | 'correct';
type Field = 'productId' | 'quantity' | 'cost' | 'note';

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | {
      status: 'ready';
      products: Product[];
      categories: Category[];
      levels: Map<string, StockLevel>;
    };

const REASON_HINTS: Record<CorrectionReason, string> = {
  expired: 'Past its expiry date and thrown away',
  damaged: 'Broken, wet or spoiled',
  lost: 'Missing, can’t be found',
  own_use: 'Taken for the family or the store',
  count_correction: 'Counted the shelf and the number is different',
};

/**
 * `/stock/in`: add stock after a grocery run, optionally with the new cost.
 * `/stock/correct`: remove stock that left without a sale, or set it to a recount.
 * `?product=<id>` picks the product.
 */
export function StockFormPage({ mode }: { mode: Mode }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [productId, setProductId] = useState(params.get('product') ?? '');
  const [unit, setUnit] = useState<SoldAs>('base');
  const [quantity, setQuantity] = useState('');
  const [cost, setCost] = useState('');
  const [note, setNote] = useState('');
  const [reason, setReason] = useState<CorrectionReason>('expired');
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const reasonName = useId();

  useEffect(() => {
    let cancelled = false;
    Promise.all([listProducts(), listCategories(), listStockLevels()]).then(
      ([products, categories, levels]) => {
        if (cancelled) return;
        setLoad({
          status: 'ready',
          products: products.filter((p) => p.is_active),
          categories,
          levels: new Map(levels.map((l) => [l.product_id, l])),
        });
      },
      (error: unknown) => {
        if (cancelled) return;
        console.error('Could not load products for stock', error);
        setLoad({ status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  const title = mode === 'in' ? 'Stock in' : 'Correct stock';

  if (load.status === 'loading') return <p role="status">Loading…</p>;
  if (load.status === 'error') {
    return (
      <section aria-labelledby="stock-form-title">
        <h1 id="stock-form-title">{title}</h1>
        <p role="alert">
          Couldn't load the products. Check your internet connection and reload the page.
        </p>
      </section>
    );
  }

  const product = load.products.find((p) => p.id === productId) ?? null;
  const tingi = product ? toTingiProduct(product) : null;
  const level = product ? load.levels.get(product.id) : undefined;
  const onHand = level?.quantity_on_hand ?? 0;
  const isRecount = mode === 'correct' && reason === 'count_correction';
  // A recount is entered in base units; the pack option only appears for adding or removing.
  const effectiveUnit: SoldAs = tingi?.pack && !isRecount ? unit : 'base';
  const unitName =
    effectiveUnit === 'pack' && tingi?.pack ? tingi.pack.name : (product?.base_unit ?? 'piece');

  function clearError(field: Field) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
    setSaveError(null);
  }

  /** Checks the form; returns the errors (empty when it's fine). */
  function check(): Partial<Record<Field, string>> {
    const found: Partial<Record<Field, string>> = {};
    if (!product) found.productId = 'Choose a product.';
    else if (parseQuantity(quantity, product.base_unit, effectiveUnit, isRecount) === null) {
      found.quantity = isRecount
        ? `Enter how many ${pluralizeUnit(product.base_unit)} are on the shelf, for example 12.`
        : quantityHint(product.base_unit, effectiveUnit);
    }
    if (isRecount && !note.trim())
      found.note = 'Say why, for example "Counted the shelf on Monday".';
    if (mode === 'in' && tingi) {
      const result = validateStockIn(
        { productId, quantity, unit: effectiveUnit, cost, note },
        tingi,
      );
      if (!result.ok && result.errors.cost) found.cost = result.errors.cost;
    }
    return found;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = check();
    setErrors(found);
    if (Object.keys(found).length > 0 || !product || !tingi) {
      focusFirstError(formRef.current, ['productId', 'quantity', 'cost', 'note'] as const, found);
      return;
    }
    setSaving(true);
    try {
      let message: string;
      if (mode === 'in') {
        const result = validateStockIn(
          { productId, quantity, unit: effectiveUnit, cost, note },
          tingi,
        );
        if (!result.ok) return;
        await recordStockIn(result.write);
        message = `Added ${describeStock(result.write.quantity_delta, tingi)} of ${product.name}`;
      } else if (isRecount) {
        const counted = Number(quantity.trim());
        const change = await correctCount(product.id, counted, note.trim());
        message =
          change === 0
            ? `${product.name} already matched the count`
            : `${product.name} set to ${describeStock(counted, tingi)}`;
      } else {
        const amount = parseQuantity(quantity, product.base_unit, effectiveUnit)!;
        const base = toBaseQuantity(amount, effectiveUnit, tingi);
        await recordLoss(
          product.id,
          base,
          reason as Exclude<CorrectionReason, 'count_correction'>,
          note.trim() || null,
        );
        message = `Removed ${describeStock(base, tingi)} of ${product.name} (${REASON_LABELS[reason].toLowerCase()})`;
      }
      void navigate('/stock', { state: { message } });
    } catch (error) {
      console.error('Could not save the stock change', error);
      setSaveError("Couldn't save. Check your internet connection and try again.");
      setSaving(false);
    }
  }

  // Products grouped by category, in category order, for the select.
  const productOptions = [
    { value: '', label: 'Choose a product' },
    ...load.categories
      .filter((c) => c.is_active)
      .flatMap((c) =>
        load.products
          .filter((p) => p.category_id === c.id)
          .map((p) => ({ value: p.id, label: `${c.name} · ${p.name}` })),
      ),
    ...load.products
      .filter((p) => !load.categories.some((c) => c.id === p.category_id && c.is_active))
      .map((p) => ({ value: p.id, label: p.name })),
  ];

  const quantityLabel = isRecount
    ? `Counted on the shelf (${pluralizeUnit(product?.base_unit ?? 'piece')})`
    : mode === 'in'
      ? `How many ${pluralizeUnit(unitName)} to add`
      : `How many ${pluralizeUnit(unitName)} to remove`;

  return (
    <section aria-labelledby="stock-form-title" className="stock-form">
      <Link to="/stock" className="back-link">
        <Icon name="back" size={18} />
        Stock
      </Link>
      <h1 id="stock-form-title">{title}</h1>

      <form
        ref={formRef}
        className="settings-form"
        aria-labelledby="stock-form-title"
        noValidate
        onSubmit={(event) => void handleSubmit(event)}
      >
        {mode === 'correct' && (
          <fieldset>
            <legend>
              <SectionTitle icon="sectionStock" color="teal">
                What happened
              </SectionTitle>
            </legend>
            <div className="reason-grid" role="radiogroup" aria-label="Reason">
              {CORRECTION_REASONS.map((value) => (
                <label key={value} className="reason-option">
                  <input
                    type="radio"
                    name={reasonName}
                    value={value}
                    checked={reason === value}
                    onChange={() => {
                      setReason(value);
                      setErrors({});
                    }}
                  />
                  <span className="reason-text">
                    <strong>{REASON_LABELS[value]}</strong>
                    <span className="hint">{REASON_HINTS[value]}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <fieldset>
          <legend>
            <SectionTitle icon={mode === 'in' ? 'sectionProduct' : 'sectionSearch'} color="orange">
              Product
            </SectionTitle>
          </legend>
          <SelectInput
            name="productId"
            label="Product"
            value={productId}
            options={productOptions}
            required
            error={errors.productId}
            onChange={(value) => {
              setProductId(value);
              setUnit('base');
              clearError('productId');
            }}
          />
          {product && tingi && (
            <p className="stock-now">
              <span className="hint">On hand now</span>
              <strong className="price">{describeStock(onHand, tingi)}</strong>
            </p>
          )}

          {tingi?.pack && !isRecount && (
            <SelectInput
              name="unit"
              label="Count in"
              value={unit}
              options={[
                { value: 'base', label: pluralizeUnit(tingi.baseUnit) },
                { value: 'pack', label: `${pluralizeUnit(tingi.pack.name)} of ${tingi.pack.size}` },
              ]}
              onChange={(value) => setUnit(value as SoldAs)}
            />
          )}

          <TextInput
            name="quantity"
            label={quantityLabel}
            value={quantity}
            inputMode={
              product && ['kg', 'g', 'l', 'ml'].includes(product.base_unit) ? 'decimal' : 'numeric'
            }
            required
            error={errors.quantity}
            onChange={(value) => {
              setQuantity(value);
              clearError('quantity');
            }}
          />

          {mode === 'in' && (
            <TextInput
              name="cost"
              label={`New cost per ${unitName} (₱)`}
              prefix="₱"
              inputMode="decimal"
              value={cost}
              error={errors.cost}
              hint={
                product?.cost_minor != null
                  ? `Optional. Current cost: ${formatPeso(product.cost_minor)} per ${product.base_unit}.`
                  : 'Optional. Used to show your profit.'
              }
              onChange={(value) => {
                setCost(value);
                clearError('cost');
              }}
            />
          )}

          <TextInput
            name="note"
            label={isRecount ? 'Why' : 'Note'}
            value={note}
            maxLength={200}
            required={isRecount}
            error={errors.note}
            hint={mode === 'in' ? 'Optional, for example where you bought it.' : undefined}
            onChange={(value) => {
              setNote(value);
              clearError('note');
            }}
          />
        </fieldset>

        <div className="form-actions">
          <button type="submit" className="primary" disabled={saving}>
            {saving ? 'Saving…' : mode === 'in' ? 'Add stock' : 'Save change'}
          </button>
          <Link to="/stock" className="button ghost">
            Cancel
          </Link>
          {saveError && (
            <p role="alert" className="status-line save-failed">
              <Icon name="error" size={18} label="Error" />
              {saveError}
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
