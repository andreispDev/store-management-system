import {
  colors,
  controlHeight,
  fontFamily,
  fontSize,
  motion,
  radius,
  shadow,
  space,
  type ColorTheme,
} from './tokens.ts'; // explicit extension: scripts/build-css.ts runs this file in plain Node

/** `textSecondary` → `text-secondary`. */
function kebab(name: string): string {
  return name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
}

function colorVars(theme: ColorTheme, indent: string): string {
  return Object.entries(theme)
    .map(([name, value]) => `${indent}--color-${kebab(name)}: ${value};`)
    .join('\n');
}

function scaleVars(prefix: string, scale: Record<string, number | string>, unit = 'px'): string {
  return Object.entries(scale)
    .map(
      ([name, value]) =>
        `  --${prefix}-${name}: ${typeof value === 'number' ? `${value}${unit}` : value};`,
    )
    .join('\n');
}

/**
 * Builds `tokens.css`: every token as a CSS custom property.
 *
 * The light theme is the default. The dark theme follows the device setting, and
 * `data-theme="light" | "dark"` on `<html>` overrides it (for the theme switch, #45).
 */
export function toCss(): string {
  return `/*
 * Generated from packages/design-tokens/src/tokens.ts by \`pnpm --filter @sms/design-tokens generate\`.
 * Do not edit by hand: change tokens.ts and rebuild. A test fails if this file is out of date.
 */
:root {
  color-scheme: light;
${colorVars(colors.light, '  ')}

${scaleVars('space', space)}
${scaleVars('radius', radius)}
${scaleVars('font-size', fontSize)}
${scaleVars('control', controlHeight)}
  --font-sans: ${fontFamily.sans};
  --font-mono: ${fontFamily.mono};
  --shadow-sm: ${shadow.sm};
  --shadow-lg: ${shadow.lg};
  --ease: ${motion.ease};
  --duration-fast: ${motion.fast}ms;
  --duration-medium: ${motion.medium}ms;
  --duration-slow: ${motion.slow}ms;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    color-scheme: dark;
${colorVars(colors.dark, '    ')}
    --shadow-sm: none;
    --shadow-lg: none;
  }
}

:root[data-theme='dark'] {
  color-scheme: dark;
${colorVars(colors.dark, '  ')}
  --shadow-sm: none;
  --shadow-lg: none;
}
`;
}
