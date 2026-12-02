import { ICONS, type IconName } from '@sms/icons';

interface IconProps {
  name: IconName;
  /** Pixel size; 20 by default (18–20 reads well next to 16px text). */
  size?: number;
  /**
   * Text alternative. Leave it out when the icon sits next to text that already
   * says the same thing (the icon is then hidden from screen readers).
   */
  label?: string;
  className?: string;
}

/**
 * A Solar icon from `@sms/icons`. It takes the current text color, so it follows
 * the text role it sits in (secondary, muted, accent).
 *
 * The SVG body is static markup generated from the Solar set at build time, never
 * user input, so rendering it as HTML is safe.
 */
export function Icon({ name, size = 20, label, className }: IconProps) {
  const icon = ICONS[name];
  return (
    <svg
      className={className ? `icon ${className}` : 'icon'}
      width={size}
      height={size}
      viewBox={icon.viewBox}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}
