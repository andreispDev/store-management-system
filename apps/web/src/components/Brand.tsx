import { Icon } from './Icon';

/** The product wordmark: a flat store glyph in the accent plus the name. */
export function Brand() {
  return (
    <span className="brand">
      <Icon name="store" size={22} />
      Store Management
    </span>
  );
}
