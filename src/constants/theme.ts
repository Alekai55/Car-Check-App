/**
 * Car-Check palette: green tones, light and dark.
 */

export const Colors = {
  light: {
    text: '#0B1F14',
    textSecondary: '#4D6B58',
    background: '#EEF6F0',
    backgroundElement: '#FFFFFF',
    backgroundSelected: '#D9EEDF',
    tint: '#1F8A4C',
    tintSoft: 'rgba(31, 138, 76, 0.14)',
    danger: '#C62828',
    warning: '#9A5B00',
  },
  dark: {
    text: '#E9F7EE',
    textSecondary: '#9BBFA8',
    background: '#06140C',
    backgroundElement: '#10241A',
    backgroundSelected: '#173A27',
    tint: '#4ADE80',
    tintSoft: 'rgba(74, 222, 128, 0.16)',
    danger: '#FF6B6B',
    warning: '#FFB74D',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

/** Widest a screen's content gets (tablets, landscape). */
export const MAX_CONTENT_WIDTH = 760;

/** From this window width, summaries go in a side column next to the list (tablet in landscape). */
export const TWO_COLUMN_MIN_WIDTH = 900;
/** Width of that side column, and the widest the two columns get together. */
export const SIDE_COLUMN_WIDTH = 360;
export const MAX_TWO_COLUMN_WIDTH = 1200;

export const Radius = {
  card: 24,
} as const;

/** Logo green: native splash, Android icon background and entry animation. */
export const Brand = {
  green: '#1F8A4C',
} as const;
