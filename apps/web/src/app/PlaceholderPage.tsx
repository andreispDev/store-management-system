import { IconTile } from '../components/CategoryTile';
import type { NavItem } from './navigation';

/** Stand-in for a page that a later epic will build. */
export function PlaceholderPage({ item }: { item: NavItem }) {
  return (
    <section aria-labelledby="page-title">
      <h1 id="page-title">{item.label}</h1>
      <div className="empty">
        <IconTile name={item.iconActive} color="orange" size={48} />
        <p>Not built yet. This page comes with epic {item.epic}.</p>
      </div>
    </section>
  );
}
