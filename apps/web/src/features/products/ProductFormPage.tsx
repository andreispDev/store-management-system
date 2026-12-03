import {
  formatPeso,
  formatUnits,
  packSavingsMinor,
  parseMoneyInput,
  pluralizeUnit,
  PRODUCT_UNITS,
  type ProductUnit,
} from '@sms/shared';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { Checkbox, SelectInput, TextInput } from '../../components/FormFields';
import { SectionTitle } from '../../components/CategoryTile';
import { Icon } from '../../components/Icon';
import { focusFirstError, useFormErrors } from '../../components/useFormErrors';
import { createProduct, getProduct, listCategories, updateProduct } from './productsApi';
import { isDuplicateNameError } from './productErrors';
import {
  emptyProductForm,
  NAME_MAX_LENGTH,
  PACK_NAME_MAX_LENGTH,
  PRODUCT_FIELDS,
  toProductForm,
  validateProduct,
  validateProductField,
  type Category,
  type ProductField,
  type ProductFormValues,
} from './productSchema';

const LABELS: Record<ProductField, string> = {
  name: 'Product name',
  price: 'Price',
  cost: 'Cost',
  packName: 'Pack name',
  packSize: 'Pieces per pack',
  packPrice: 'Pack price',
  reorderLevel: 'Low-stock level',
};

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; categories: Category[] };

/**
 * Add or edit a product, including tingi (selling a pack or a single piece).
 *
 * `/products/new` adds a product; `/products/:id` edits one. Products are never deleted:
 * untick "Active" to hide one from the Sell screen while old sales keep pointing to it.
 */
export function ProductFormPage() {
  const { id } = useParams();
  const isNew = id === undefined;
  const navigate = useNavigate();
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [values, setValues] = useState<ProductFormValues>(emptyProductForm);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const formErrors = useFormErrors(LABELS);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all([listCategories(), isNew ? Promise.resolve(null) : getProduct(id)]).then(
      ([categories, product]) => {
        if (cancelled) return;
        if (!isNew && !product) {
          setLoad({ status: 'not-found' });
          return;
        }
        if (product) setValues(toProductForm(product));
        setLoad({ status: 'ready', categories });
      },
      (error: unknown) => {
        if (cancelled) return;
        console.error('Could not load the product', error);
        setLoad({ status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [id, isNew]);

  const title = isNew ? 'Add product' : 'Edit product';

  if (load.status === 'loading') return <p role="status">Loading…</p>;
  if (load.status !== 'ready') {
    return (
      <section aria-labelledby="product-title">
        <h1 id="product-title">{title}</h1>
        <p role="alert">
          {load.status === 'not-found'
            ? "This product doesn't exist."
            : "Couldn't load the product. Check your internet connection and reload the page."}
        </p>
        <Link to="/products">Back to products</Link>
      </section>
    );
  }

  function change<K extends keyof ProductFormValues>(field: K, value: ProductFormValues[K]) {
    const next = { ...values, [field]: value };
    setValues(next);
    setSaveError(null);
    if (isProductField(field)) formErrors.changed(field, validateProductField(field, next));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validateProduct(values);
    if (!result.ok) {
      formErrors.showAll(result.errors);
      focusFirstError(formRef.current, PRODUCT_FIELDS, result.errors);
      return;
    }
    setSaving(true);
    try {
      const saved = isNew
        ? await createProduct(result.write)
        : await updateProduct(id, result.write);
      void navigate('/products', {
        state: { message: `${saved.name} ${isNew ? 'added' : 'saved'}` },
      });
    } catch (error) {
      if (isDuplicateNameError(error)) {
        formErrors.showAll({
          name: 'A product with this name already exists. Use a different name.',
        });
        focusFirstError(formRef.current, PRODUCT_FIELDS, { name: 'duplicate' });
      } else {
        console.error('Could not save the product', error);
        setSaveError("Couldn't save the product. Check your internet connection and try again.");
      }
      setSaving(false);
    }
  }

  const field = (name: ProductField) => ({
    name,
    value: values[name],
    error: formErrors.errors[name],
    onChange: (value: string) => change(name, value),
    onBlur: () => formErrors.left(name, validateProductField(name, values)),
  });

  const unit = values.baseUnit;
  const categoryOptions = [
    { value: '', label: 'No category' },
    ...load.categories
      .filter((c) => c.is_active || c.id === values.categoryId)
      .map((c) => ({ value: c.id, label: c.name })),
  ];

  return (
    <section aria-labelledby="product-title" className="product-form-page">
      <Link to="/products" className="back-link">
        <Icon name="back" size={18} />
        Products
      </Link>
      <h1 id="product-title">{title}</h1>

      <form
        ref={formRef}
        className="settings-form"
        aria-labelledby="product-title"
        noValidate
        onSubmit={(event) => void handleSubmit(event)}
      >
        <fieldset>
          <legend>
            <SectionTitle icon="sectionProduct" color="orange">
              Product
            </SectionTitle>
          </legend>
          <TextInput {...field('name')} label="Product name" required maxLength={NAME_MAX_LENGTH} />
          <SelectInput
            name="categoryId"
            label="Category"
            value={values.categoryId}
            options={categoryOptions}
            onChange={(value) => change('categoryId', value)}
          />
          <SelectInput
            name="baseUnit"
            label="Sold by the"
            value={unit}
            options={PRODUCT_UNITS.map((u) => ({ value: u, label: u }))}
            onChange={(value) => change('baseUnit', value as ProductUnit)}
            hint="The smallest unit you sell. Stock is counted in this unit."
            required
          />
          <TextInput
            {...field('price')}
            label={`Price per ${unit} (₱)`}
            prefix="₱"
            inputMode="decimal"
            required
            hint="Tax included."
          />
          <TextInput
            {...field('cost')}
            label={`Cost per ${unit} (₱)`}
            prefix="₱"
            inputMode="decimal"
            hint="Optional. What you pay for one, used to show your profit."
          />
        </fieldset>

        <fieldset>
          <legend>
            <SectionTitle icon="sectionTingi" color="amber">
              Tingi
            </SectionTitle>
          </legend>
          <Checkbox
            name="soldByPack"
            label="Also sold as a whole pack"
            checked={values.soldByPack}
            onChange={(checked) => change('soldByPack', checked)}
            hint={`For example cigarettes: sell one ${unit}, or a pack of 20.`}
          />
          {values.soldByPack && (
            <>
              <TextInput
                {...field('packName')}
                label="Pack name"
                required
                maxLength={PACK_NAME_MAX_LENGTH}
                hint="What you call it, for example pack, strip or box."
              />
              <TextInput
                {...field('packSize')}
                label={`${capitalize(pluralizeUnit(unit))} per pack`}
                inputMode="numeric"
                required
              />
              <TextInput
                {...field('packPrice')}
                label="Pack price (₱)"
                prefix="₱"
                inputMode="decimal"
                required
                hint={packHint(values)}
              />
            </>
          )}
        </fieldset>

        <fieldset>
          <legend>
            <SectionTitle icon="sectionStock" color="teal">
              Stock and display
            </SectionTitle>
          </legend>
          <TextInput
            {...field('reorderLevel')}
            label={`Low-stock level (${pluralizeUnit(unit)})`}
            inputMode="decimal"
            hint="Optional. Leave empty to use the store default from Settings."
          />
          <Checkbox
            name="isFavorite"
            label="Favorite"
            checked={values.isFavorite}
            onChange={(checked) => change('isFavorite', checked)}
            hint="Favorites appear first on the Sell screen."
          />
          {!isNew && (
            <Checkbox
              name="isActive"
              label="Active"
              checked={values.isActive}
              onChange={(checked) => change('isActive', checked)}
              hint="Untick to hide it from the Sell screen. Old sales still show it."
            />
          )}
        </fieldset>

        <div className="form-actions">
          <button type="submit" className="primary" disabled={saving}>
            {saving ? 'Saving…' : isNew ? 'Add product' : 'Save changes'}
          </button>
          <Link to="/products" className="button ghost">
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

      <div aria-live="polite" className="visually-hidden">
        {formErrors.announcement}
      </div>
    </section>
  );
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function isProductField(field: keyof ProductFormValues): field is ProductField {
  return (PRODUCT_FIELDS as readonly string[]).includes(field);
}

/** "Buying 20 sticks one by one costs ₱200.00, so the pack saves ₱20.00." */
function packHint(values: ProductFormValues): string {
  const price = parseMoneyInput(values.price);
  const packPrice = parseMoneyInput(values.packPrice);
  const size = Number(values.packSize);
  if (price === null || packPrice === null || !Number.isInteger(size) || size < 2) {
    return 'Often cheaper than buying each piece.';
  }
  const savings = packSavingsMinor({
    priceMinor: price,
    pack: { name: values.packName, size, priceMinor: packPrice },
  });
  const loose = `${formatUnits(size, values.baseUnit)} one by one cost ${formatPeso(price * size)}`;
  return savings > 0
    ? `${loose}, so the pack saves the customer ${formatPeso(savings)}.`
    : `${loose}. The pack isn't cheaper.`;
}
