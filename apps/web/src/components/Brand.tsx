import { Icon } from './Icon';

/** The product wordmark: a two-tone store icon on an orange gradient tile, plus the name. */
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-mark" aria-hidden="true">
        <Icon name="brandMark" size={20} />
      </span>
      Store Management
    </span>
  );
}
