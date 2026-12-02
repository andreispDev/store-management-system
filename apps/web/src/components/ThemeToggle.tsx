import { toggleScheme, useColorScheme } from '../lib/colorScheme';
import { Icon } from './Icon';

/**
 * A two-state theme button for the app chrome (Modern Web Guidance, dark-mode-toggle):
 * it switches to the opposite of what's on screen, and back to following the device
 * when that matches. The hook follows device changes live, so the label stays right.
 * Settings → Appearance offers all three choices, including "System".
 */
export function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const { resolved } = useColorScheme();
  const label = resolved === 'dark' ? 'Light theme' : 'Dark theme';

  return (
    <button
      type="button"
      className={withLabel ? 'ghost theme-toggle' : 'icon-button theme-toggle'}
      aria-label={withLabel ? undefined : `Switch to ${label.toLowerCase()}`}
      title={withLabel ? undefined : `Switch to ${label.toLowerCase()}`}
      onClick={toggleScheme}
    >
      <Icon name={resolved === 'dark' ? 'themeLight' : 'themeDark'} />
      {withLabel && label}
    </button>
  );
}
