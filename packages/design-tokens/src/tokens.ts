/**
 * Design tokens: the one source of colors, type, spacing, radius, depth and motion
 * for the web app (as CSS variables, see `tokens.css`) and the phone app (NativeWind, later).
 *
 * Direction (unslop, 2026-12-04):
 * - Product: selling and record-keeping for one sari-sari store owner.
 * - Character: practical, neighborly, exact with money.
 * - World: the store window: hand-lettered price signs, the utang notebook, paper receipts.
 * - Surfaces stay quiet warm neutrals; the warmth lives in one ember-orange accent
 *   and in the "moments": the paper receipt and big tabular peso figures.
 * - Signature: the torn receipt edge, only on receipt-like things.
 */

/** One color theme. Every value is a CSS color. */
export interface ColorTheme {
  /** Page background. */
  bg: string;
  /** The deepest surface: the navigation sidebar. */
  sunken: string;
  /** Cards, panels, table. */
  surface: string;
  /** Inputs, hovered and selected rows. */
  raised: string;
  /** Hairlines between things: primary text at about 10%. */
  border: string;
  /** Input borders: strong enough for 3:1 against the surface (WCAG 1.4.11). */
  borderStrong: string;
  text: string;
  textSecondary: string;
  /** Meta and captions only; about 4.5:1 on its surface. */
  textMuted: string;
  /** The one accent: primary buttons, the current page, key figures. */
  accent: string;
  accentHover: string;
  /** Text on top of the accent. */
  onAccent: string;
  /** The accent used as text or ink on the page (links), at 4.5:1. */
  accentInk: string;
  /** A very light accent wash for the selected navigation item. */
  accentSoft: string;
  positive: string;
  negative: string;
  negativeSoft: string;
  /** Thermal receipt paper and its ink. Stays light in both themes, like real paper. */
  paper: string;
  paperInk: string;
  paperEdge: string;
}

export const colors: { light: ColorTheme; dark: ColorTheme } = {
  light: {
    bg: '#f8f7f4',
    sunken: '#f1efea',
    surface: '#ffffff',
    raised: '#f3f2ee',
    border: 'rgb(28 26 23 / 0.1)',
    borderStrong: '#8f8981',
    text: '#1c1a17',
    textSecondary: '#57524b',
    textMuted: '#716c65',
    accent: '#b9471a',
    accentHover: '#9f3c15',
    onAccent: '#ffffff',
    accentInk: '#a33f17',
    accentSoft: '#f8ebe4',
    positive: '#15803d',
    negative: '#b91c1c',
    negativeSoft: '#fdeeee',
    paper: '#fbfaf6',
    paperInk: '#2a2825',
    paperEdge: '#d9d5cc',
  },
  dark: {
    bg: '#151413',
    sunken: '#100f0e',
    surface: '#1b1a18',
    raised: '#252321',
    border: 'rgb(238 235 230 / 0.09)',
    borderStrong: '#7d7871',
    text: '#eeebe6',
    textSecondary: '#aaa59d',
    textMuted: '#8f8a82',
    accent: '#f0874f',
    accentHover: '#f59a68',
    onAccent: '#1d0f07',
    accentInk: '#f39a68',
    accentSoft: '#2c1f18',
    positive: '#4cc38a',
    negative: '#f2555a',
    negativeSoft: '#2e1a1a',
    paper: '#f4f2ec',
    paperInk: '#2a2825',
    paperEdge: '#a39e95',
  },
};

/** The 4px spacing scale, in pixels. */
export const space = {
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

/** Corner radius in pixels. Nested radius: inner = outer − padding, never below 4. */
export const radius = {
  sm: 6, // tags, keycaps
  md: 10, // inputs, buttons, rows
  lg: 14, // cards
  xl: 18, // panels
} as const;

/** Font sizes in pixels. Body is 16 so prices and labels read easily at the counter. */
export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  '2xl': 28,
  figure: 32,
} as const;

/** Both families are bundled with the app (@fontsource), so they work offline. */
export const fontFamily = {
  sans: "'Figtree Variable', 'Figtree', system-ui, sans-serif",
  mono: "'IBM Plex Mono', ui-monospace, 'Cascadia Mono', monospace",
} as const;

/** Control heights in pixels: touch-friendly everywhere. */
export const controlHeight = {
  sm: 36,
  md: 44,
} as const;

/** Light theme only; the dark theme uses surface steps and hairlines instead. */
export const shadow = {
  sm: '0 1px 2px rgb(0 0 0 / 0.05)',
  lg: '0 8px 24px rgb(0 0 0 / 0.06)',
} as const;

/** One easing curve and a few durations (milliseconds). */
export const motion = {
  ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
  fast: 150,
  medium: 200,
  slow: 400,
} as const;
