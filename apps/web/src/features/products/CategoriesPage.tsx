import { useEffect, useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router';

import { Icon } from '../../components/Icon';

import {
  createCategory,
  isDuplicateNameError,
  listCategories,
  updateCategory,
} from './productsApi';
import type { Category } from './productSchema';

const NAME_MAX_LENGTH = 40;

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready' };

/** Checks a category name. */
export function validateCategoryName(name: string, others: Category[]): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Enter a category name.';
  if (trimmed.length > NAME_MAX_LENGTH) return `Use ${NAME_MAX_LENGTH} characters or fewer.`;
  if (others.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
    return 'A category with this name already exists.';
  }
  return null;
}

/**
 * Products → Categories: add, rename, reorder and hide the groups shown on the
 * Sell screen (e.g. Drinks, Snacks). Categories are hidden, never deleted, so
 * products and old sales keep their category.
 */
export function CategoriesPage() {
  const [load, setLoad] = useState<LoadState>({ status: 'loading' });
  const [categories, setCategories] = useState<Category[]>([]);
  const [newName, setNewName] = useState('');
  const [newError, setNewError] = useState<string | null>(null);
  const [status, setStatus] = useState('');
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const newId = useId();

  useEffect(() => {
    let cancelled = false;
    listCategories().then(
      (list) => {
        if (cancelled) return;
        setCategories(list);
        setLoad({ status: 'ready' });
      },
      (error: unknown) => {
        if (cancelled) return;
        console.error('Could not load categories', error);
        setLoad({ status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  if (load.status === 'loading') return <p role="status">Loading categories…</p>;
  if (load.status === 'error') {
    return (
      <section aria-labelledby="categories-title">
        <h1 id="categories-title">Categories</h1>
        <p role="alert">
          Couldn't load the categories. Check your internet connection and reload the page.
        </p>
      </section>
    );
  }

  /** Runs a change, shows the result, and keeps the list in order. */
  async function run(action: () => Promise<Category[]>, done: string) {
    setBusy(true);
    setFailure(null);
    setStatus('');
    try {
      const changed = await action();
      setCategories((prev) =>
        prev
          .map((c) => changed.find((x) => x.id === c.id) ?? c)
          .concat(changed.filter((x) => !prev.some((c) => c.id === x.id)))
          .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name)),
      );
      setStatus(done);
    } catch (error) {
      console.error('Could not change the categories', error);
      setFailure(
        isDuplicateNameError(error)
          ? 'A category with this name already exists.'
          : "Couldn't save. Check your internet connection and try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const error = validateCategoryName(newName, categories);
    setNewError(error);
    if (error) {
      document.getElementById(newId)?.focus();
      return;
    }
    const name = newName.trim();
    const nextOrder = Math.max(0, ...categories.map((c) => c.sort_order)) + 1;
    void run(async () => [await createCategory(name, nextOrder)], `${name} added`).then(() =>
      setNewName(''),
    );
  }

  /** Swaps a category with its neighbour, so it moves up or down one place. */
  function move(index: number, direction: -1 | 1) {
    const a = categories[index];
    const b = categories[index + direction];
    if (!a || !b) return;
    // Give them distinct positions even if they shared one.
    const aOrder = index + direction + 1;
    const bOrder = index + 1;
    void run(
      async () =>
        Promise.all([
          updateCategory(a.id, { sort_order: aOrder }),
          updateCategory(b.id, { sort_order: bOrder }),
        ]),
      `${a.name} moved ${direction < 0 ? 'up' : 'down'}`,
    );
  }

  return (
    <section aria-labelledby="categories-title" className="categories">
      <Link to="/products" className="back-link">
        <Icon name="back" size={18} />
        Products
      </Link>
      <h1 id="categories-title">Categories</h1>
      <p className="hint">Categories group products on the Sell screen, in this order.</p>

      <form
        className="inline-form add-category"
        noValidate
        onSubmit={handleAdd}
        aria-labelledby="add-category-title"
      >
        <h2 id="add-category-title" className="visually-hidden">
          Add a category
        </h2>
        <div className="field">
          <label htmlFor={newId}>New category</label>
          <input
            id={newId}
            name="name"
            value={newName}
            maxLength={NAME_MAX_LENGTH}
            autoComplete="off"
            aria-invalid={Boolean(newError)}
            aria-describedby={newError ? `${newId}-error` : undefined}
            onChange={(event) => {
              setNewName(event.target.value);
              if (newError && !validateCategoryName(event.target.value, categories))
                setNewError(null);
            }}
          />
          {newError && (
            <span id={`${newId}-error`} className="error-msg">
              <Icon name="error" size={18} label="Error" />
              {newError}
            </span>
          )}
        </div>
        <button type="submit" className="primary" disabled={busy}>
          <Icon name="add" />
          Add category
        </button>
      </form>

      <p role="status" className="save-ok">
        {status}
      </p>
      {failure && (
        <p role="alert" className="status-line save-failed">
          <Icon name="error" size={18} label="Error" />
          {failure}
        </p>
      )}

      {categories.length === 0 ? (
        <div className="empty">
          <Icon name="categories" size={24} />
          <p>No categories yet. Add one above, for example Drinks.</p>
        </div>
      ) : (
        <ol className="category-list">
          {categories.map((category, index) => (
            <CategoryRow
              key={category.id}
              category={category}
              others={categories.filter((c) => c.id !== category.id)}
              isFirst={index === 0}
              isLast={index === categories.length - 1}
              busy={busy}
              onRename={(name) =>
                void run(
                  async () => [await updateCategory(category.id, { name })],
                  `Renamed to ${name}`,
                )
              }
              onToggle={() =>
                void run(
                  async () => [
                    await updateCategory(category.id, { is_active: !category.is_active }),
                  ],
                  category.is_active ? `${category.name} hidden` : `${category.name} shown`,
                )
              }
              onMoveUp={() => move(index, -1)}
              onMoveDown={() => move(index, 1)}
            />
          ))}
        </ol>
      )}
    </section>
  );
}

function CategoryRow({
  category,
  others,
  isFirst,
  isLast,
  busy,
  onRename,
  onToggle,
  onMoveUp,
  onMoveDown,
}: {
  category: Category;
  others: Category[];
  isFirst: boolean;
  isLast: boolean;
  busy: boolean;
  onRename: (name: string) => void;
  onToggle: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
}) {
  const [name, setName] = useState(category.name);
  const [error, setError] = useState<string | null>(null);
  const id = useId();
  const changed = name.trim() !== category.name;

  function handleRename(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const problem = validateCategoryName(name, others);
    setError(problem);
    if (problem) return;
    onRename(name.trim());
  }

  return (
    <li className={category.is_active ? undefined : 'inactive'}>
      <form className="inline-form" noValidate onSubmit={handleRename}>
        <div className="field">
          <label htmlFor={id} className="visually-hidden">
            Name of {category.name}
          </label>
          <input
            id={id}
            name="name"
            value={name}
            maxLength={NAME_MAX_LENGTH}
            autoComplete="off"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${id}-error` : undefined}
            onChange={(event) => {
              setName(event.target.value);
              if (error && !validateCategoryName(event.target.value, others)) setError(null);
            }}
          />
          {error && (
            <span id={`${id}-error`} className="error-msg">
              <Icon name="error" size={18} label="Error" />
              {error}
            </span>
          )}
        </div>
        {changed && (
          <button type="submit" disabled={busy}>
            Save name
          </button>
        )}
        {!category.is_active && <span className="tag">Hidden</span>}
        <button
          type="button"
          disabled={busy || isFirst}
          aria-label={`Move ${category.name} up`}
          onClick={onMoveUp}
        >
          <Icon name="moveUp" />
        </button>
        <button
          type="button"
          disabled={busy || isLast}
          aria-label={`Move ${category.name} down`}
          onClick={onMoveDown}
        >
          <Icon name="moveDown" />
        </button>
        <button type="button" className="ghost" disabled={busy} onClick={onToggle}>
          <Icon name={category.is_active ? 'hidden' : 'shown'} />
          {category.is_active ? 'Hide' : 'Show'}
        </button>
      </form>
    </li>
  );
}
