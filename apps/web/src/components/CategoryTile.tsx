import type { CategoryColorKey } from '@sms/design-tokens';
import { CATEGORY_ICONS, type CategoryIconKey, type IconName } from '@sms/icons';

import { Icon } from './Icon';

interface IconTileProps {
  name: IconName;
  color: CategoryColorKey;
  /** Tile size in pixels; the icon is a little over half of it. */
  size?: number;
  /** Text alternative; leave out when text next to the tile says the same. */
  label?: string;
}

/**
 * A colored two-tone icon on a tinted tile. Colors come from tokens
 * (`--cat-<color>-fg/bg`), so they follow light and dark mode.
 */
export function IconTile({ name, color, size = 32, label }: IconTileProps) {
  return (
    <span
      className="cat-tile"
      style={{
        inlineSize: size,
        blockSize: size,
        color: `var(--cat-${color}-fg)`,
        background: `var(--cat-${color}-bg)`,
      }}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <Icon name={name} size={Math.round(size * 0.6)} />
    </span>
  );
}

/** A category's icon on its color, e.g. a blue bottle for Drinks. */
export function CategoryTile({
  icon,
  color,
  size,
  label,
}: {
  icon: CategoryIconKey;
  color: CategoryColorKey;
  size?: number;
  label?: string;
}) {
  return <IconTile name={CATEGORY_ICONS[icon].icon} color={color} size={size} label={label} />;
}

/** A form section heading with a colored icon, used inside `<legend>`. */
export function SectionTitle({
  icon,
  color,
  children,
}: {
  icon: IconName;
  color: CategoryColorKey;
  children: string;
}) {
  return (
    <span className="section-title">
      <IconTile name={icon} color={color} size={32} />
      {children}
    </span>
  );
}
