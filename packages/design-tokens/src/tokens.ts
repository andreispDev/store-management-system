/**
 * Design tokens: the one source of colors, type, spacing, radius, depth and motion
 * for the web app (as CSS variables, see `tokens.css`) and the phone app (NativeWind, later).
 *
 * Direction (revised 2026-12-04 with the client):
 * - A clean, enterprise-grade app look: near-neutral surfaces, hairline borders, compact
 *   Geist type, Geist Mono for figures (reference: vettedleads.app's type and spacing).
 * - Brand: an **orange gradient** for the primary action, and a minimal orange glow in
 *   the page background so it isn't flat.
 * - Light and dark themes; the user can follow the system or pick one.
 * - The paper receipt (thermal paper, torn edge) stays the one rich "moment".
 */

/** One color theme. Values are CSS colors; `*Gradient` values are CSS gradients. */
export interface ColorTheme {
  /** Page background (under the glow). */
  bg: string;
  /** The deepest surface: the navigation sidebar. */
  sunken: string;
  /** Cards, panels, table. */
  surface: string;
  /** Inputs, hovered and selected rows. */
  raised: string;
  /** Hairlines between things. */
  border: string;
  /** Input borders: at least 3:1 against the surface (WCAG 1.4.11). */
  borderStrong: string;
  text: string;
  textSecondary: string;
  /** Meta and captions only; at least 4.5:1 on its surface. */
  textMuted: string;
  /** Solid brand orange: focus ring, current-page icon, small marks. */
  accent: string;
  /** The primary button's gradient stops (top → bottom). */
  accentFrom: string;
  accentTo: string;
  accentGradient: string;
  accentGradientHover: string;
  /** Text on the orange gradient. Dark, because white on bright orange fails 4.5:1. */
  onAccent: string;
  /** Orange used as text or ink on the page (links), at 4.5:1. */
  accentInk: string;
  /** A light orange wash for the selected navigation item. */
  accentSoft: string;
  /** The minimal orange glow at the top of the page background. */
  bgGlow: string;
  positive: string;
  negative: string;
  negativeSoft: string;
  /** Thermal receipt paper and its ink. Stays light in both themes, like real paper. */
  paper: string;
  paperInk: string;
  paperEdge: string;
}

const ORANGE_GRADIENT = 'linear-gradient(180deg, #fb923c 0%, #f97316 45%, #ea580c 100%)';
const ORANGE_GRADIENT_HOVER = 'linear-gradient(180deg, #fdba74 0%, #fb923c 45%, #f97316 100%)';

export const colors: { light: ColorTheme; dark: ColorTheme } = {
  light: {
    bg: '#fafaf9',
    sunken: '#f5f5f4',
    surface: '#ffffff',
    raised: '#f2f2f1',
    border: 'rgb(23 23 23 / 0.08)',
    borderStrong: '#8a8a87',
    text: '#171717',
    textSecondary: '#525252',
    textMuted: '#6b6b6b',
    accent: '#ea580c',
    accentFrom: '#fb923c',
    accentTo: '#ea580c',
    accentGradient: ORANGE_GRADIENT,
    accentGradientHover: ORANGE_GRADIENT_HOVER,
    onAccent: '#1c0a02',
    accentInk: '#c2410c',
    accentSoft: '#fff1e6',
    bgGlow: 'rgb(249 115 22 / 0.10)',
    positive: '#15803d',
    negative: '#b91c1c',
    negativeSoft: '#fdeeee',
    paper: '#fbfaf6',
    paperInk: '#2a2825',
    paperEdge: '#d9d5cc',
  },
  dark: {
    bg: '#0e0e0d',
    sunken: '#0a0a09',
    surface: '#161615',
    raised: '#1f1f1e',
    border: 'rgb(250 250 250 / 0.08)',
    borderStrong: '#6b6b68',
    text: '#f5f4f1',
    textSecondary: '#a1a1a1',
    textMuted: '#8a8a87',
    accent: '#f97316',
    accentFrom: '#fb923c',
    accentTo: '#ea580c',
    accentGradient: ORANGE_GRADIENT,
    accentGradientHover: ORANGE_GRADIENT_HOVER,
    onAccent: '#1c0a02',
    accentInk: '#fb923c',
    accentSoft: 'rgb(249 115 22 / 0.12)',
    bgGlow: 'rgb(249 115 22 / 0.12)',
    positive: '#4cc38a',
    negative: '#f2555a',
    negativeSoft: '#2a1515',
    paper: '#f4f2ec',
    paperInk: '#2a2825',
    paperEdge: '#a39e95',
  },
};

/** One category color: the icon (`fg`) on its tile (`bg`), in each theme. */
export interface CategoryColor {
  light: { fg: string; bg: string };
  dark: { fg: string; bg: string };
}

/**
 * Colors for category icons (stored in `categories.color`). The database only accepts
 * these keys. Every icon passes 3:1 on its tile in both themes (WCAG 1.4.11).
 */
export const categoryColors = {
  orange: { light: { fg: '#ea580c', bg: '#ffedd5' }, dark: { fg: '#fb923c', bg: '#2e1a0c' } },
  amber: { light: { fg: '#b45309', bg: '#fef3c7' }, dark: { fg: '#fbbf24', bg: '#2c2208' } },
  lime: { light: { fg: '#4d7c0f', bg: '#ecfccb' }, dark: { fg: '#a3e635', bg: '#1d2a0b' } },
  green: { light: { fg: '#15803d', bg: '#dcfce7' }, dark: { fg: '#4ade80', bg: '#0f2a19' } },
  teal: { light: { fg: '#0f766e', bg: '#ccfbf1' }, dark: { fg: '#2dd4bf', bg: '#0b2a27' } },
  sky: { light: { fg: '#0369a1', bg: '#e0f2fe' }, dark: { fg: '#38bdf8', bg: '#0a2433' } },
  blue: { light: { fg: '#2563eb', bg: '#dbeafe' }, dark: { fg: '#60a5fa', bg: '#111f3a' } },
  violet: { light: { fg: '#7c3aed', bg: '#ede9fe' }, dark: { fg: '#a78bfa', bg: '#211a3d' } },
  pink: { light: { fg: '#db2777', bg: '#fce7f3' }, dark: { fg: '#f472b6', bg: '#33142a' } },
  red: { light: { fg: '#dc2626', bg: '#fee2e2' }, dark: { fg: '#f87171', bg: '#351414' } },
  slate: { light: { fg: '#475569', bg: '#e2e8f0' }, dark: { fg: '#94a3b8', bg: '#1e2530' } },
} as const satisfies Record<string, CategoryColor>;

export type CategoryColorKey = keyof typeof categoryColors;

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
  md: 8, // inputs, rows
  btn: 10, // buttons
  lg: 12, // cards
  xl: 16, // panels
} as const;

/** Font sizes in pixels: a compact app scale (Geist reads well small). */
export const fontSize = {
  xs: 12,
  sm: 13,
  md: 15,
  lg: 17,
  xl: 20,
  '2xl': 26,
  figure: 30,
} as const;

/** Both families are bundled with the app (@fontsource), so they work offline. */
export const fontFamily = {
  sans: "'Geist Variable', 'Geist', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  mono: "'Geist Mono Variable', 'Geist Mono', ui-monospace, 'Cascadia Mono', monospace",
} as const;

/** Control heights in pixels. 40 stays comfortable for touch. */
export const controlHeight = {
  sm: 32,
  md: 40,
} as const;

/** Depth. In dark mode small shadows disappear; surfaces and hairlines carry depth. */
export const shadow = {
  sm: '0 1px 2px rgb(0 0 0 / 0.04)',
  md: '0 1px 2px rgb(0 0 0 / 0.04), 0 4px 12px rgb(0 0 0 / 0.04)',
  lg: '0 12px 32px rgb(0 0 0 / 0.10)',
  /** A soft top highlight on the gradient button. */
  accentInset: 'inset 0 1px 0 rgb(255 255 255 / 0.35)',
} as const;

/** One easing curve and a few durations (milliseconds). */
export const motion = {
  ease: 'cubic-bezier(0.22, 1, 0.36, 1)',
  fast: 150,
  medium: 200,
  slow: 400,
} as const;
