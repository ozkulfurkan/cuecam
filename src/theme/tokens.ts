import type { TextStyle } from 'react-native';

export const spacing = {
  /** Hairline gaps, e.g. the vertical padding of small chips. */
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 22,
  pill: 999,
} as const;

export const fontSize = {
  caption: 13,
  body: 16,
  subtitle: 20,
  title: 34,
  /** Full-screen numbers, e.g. the recording countdown. */
  display: 120,
} as const;

export const iconSize = {
  sm: 18,
  md: 24,
  lg: 32,
  /** Hero icons, e.g. on the intro pages. */
  xl: 56,
} as const;

// Minimum touch target (Apple HIG 44pt, Material 48dp — use the larger).
export const touchTarget = 48;

/** Page indicator dots (intro). */
export const dotSize = 8;

export const opacity = {
  pressed: 0.8,
  disabled: 0.4,
} as const;

/** Outline width for focus/edit frames (e.g. the movable prompter box). */
export const frameBorderWidth = 2;

export const sliderSize = {
  track: 6,
  thumb: 26,
  thumbBorder: 3,
} as const;

/** Soft shadow for raised cards on light backgrounds (iOS shadow / Android elevation). */
export const cardShadow = {
  shadowColor: '#000000',
  shadowOpacity: 0.06,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 2,
} as const;

/**
 * Dark halo around text drawn straight on the camera image (no backing), so
 * white letters stay readable over a bright picture.
 */
export const overCameraTextShadow = {
  textShadowColor: 'rgba(0, 0, 0, 0.9)',
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 5,
} as const satisfies TextStyle;

/** Height of the main buttons (taller than the minimum touch target). */
export const buttonHeight = 52;

export const recordButtonSize = {
  outer: 76,
  ring: 4,
  dot: 60,
  stop: 30,
} as const;

export const textStyles = {
  // Large, tight titles in the style of current iOS / Material 3 apps.
  title: { fontSize: fontSize.title, lineHeight: 41, fontWeight: '800', letterSpacing: -0.8 },
  subtitle: { fontSize: fontSize.subtitle, lineHeight: 26, fontWeight: '700', letterSpacing: -0.3 },
  body: { fontSize: fontSize.body, lineHeight: 22, fontWeight: '400' },
  label: { fontSize: fontSize.body, lineHeight: 20, fontWeight: '600', letterSpacing: -0.1 },
  caption: { fontSize: fontSize.caption, lineHeight: 18, fontWeight: '400' },
  /** Small caps-style section headings. */
  overline: { fontSize: fontSize.caption, lineHeight: 16, fontWeight: '700', letterSpacing: 0.8 },
} as const satisfies Record<string, TextStyle>;
