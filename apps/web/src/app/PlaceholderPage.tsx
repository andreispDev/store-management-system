import type { NavItem } from './navigation';

/** Stand-in for a page that a later epic will build. */
export function PlaceholderPage({ item }: { item: NavItem }) {
  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title">{item.label}</h1>
      <p>This page is built in epic {item.epic}.</p>
    </section>
  );
}
