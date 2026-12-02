import { Icon } from './Icon';

/** The product wordmark: the store glyph on an orange gradient tile, plus the name. */
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <Icon name="store" size={18} />
      </span>
      Store Management
    </span>
  );
}
