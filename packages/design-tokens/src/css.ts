import {
  categoryColors,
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

/** `--cat-sky-fg` / `--cat-sky-bg` for every category color in one theme. */
function categoryVars(theme: 'light' | 'dark', indent: string): string {
  return Object.entries(categoryColors)
    .map(
      ([name, color]) =>
        `${indent}--cat-${name}-fg: ${color[theme].fg};\n${indent}--cat-${name}-bg: ${color[theme].bg};`,
    )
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

const DARK_META = `:root:has(> head > meta[name='color-scheme'][content='dark'])`;
const LIGHT_META = `:root:has(> head > meta[name='color-scheme'][content='light'])`;

/**
 * Builds `tokens.css`: every token as a CSS custom property.
 *
 * Theme (Modern Web Guidance, dark-mode-toggle): the page follows the device by default.
 * A user's choice is written to `<meta name="color-scheme">` (`light` or `dark`) by an
 * inline script in index.html, and these rules follow that meta. Without JS the page
 * still follows the device.
 */
export function toCss(): string {
  return `/*
 * Generated from packages/design-tokens/src/tokens.ts by \`pnpm --filter @sms/design-tokens generate\`.
 * Do not edit by hand: change tokens.ts and rebuild. A test fails if this file is out of date.
 */
:root {
  color-scheme: light dark;
${colorVars(colors.light, '  ')}
${categoryVars('light', '  ')}

${scaleVars('space', space)}
${scaleVars('radius', radius)}
${scaleVars('font-size', fontSize)}
${scaleVars('control', controlHeight)}
  --font-sans: ${fontFamily.sans};
  --font-mono: ${fontFamily.mono};
  --shadow-sm: ${shadow.sm};
  --shadow-md: ${shadow.md};
  --shadow-lg: ${shadow.lg};
  --shadow-accent-inset: ${shadow.accentInset};
  --ease: ${motion.ease};
  --duration-fast: ${motion.fast}ms;
  --duration-medium: ${motion.medium}ms;
  --duration-slow: ${motion.slow}ms;
}

${LIGHT_META} {
  color-scheme: light;
}

/* Dark: when the device is dark and the user hasn't picked light. */
@media (prefers-color-scheme: dark) {
  :root:not(:has(> head > meta[name='color-scheme'][content='light'])) {
${colorVars(colors.dark, '    ')}
${categoryVars('dark', '    ')}
    --shadow-sm: none;
    --shadow-md: none;
  }
}

/* Dark: when the user picked dark, whatever the device says. */
${DARK_META} {
  color-scheme: dark;
${colorVars(colors.dark, '  ')}
${categoryVars('dark', '  ')}
  --shadow-sm: none;
  --shadow-md: none;
}
`;
}
