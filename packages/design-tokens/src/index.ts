/**
 * @sms/design-tokens: colors, type, spacing, radius, depth and motion for both apps.
 * The web app imports `@sms/design-tokens/tokens.css`; code can import the values here.
 */
export {
  categoryColors,
  colors,
  controlHeight,
  fontFamily,
  fontSize,
  motion,
  radius,
  shadow,
  space,
  type CategoryColor,
  type CategoryColorKey,
  type ColorTheme,
} from './tokens';
// toCss (src/css.ts) is used only by the generate script and tests, so it isn't
// exported here: apps importing token values don't need the CSS generator.
