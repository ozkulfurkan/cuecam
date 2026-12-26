import { darkPalette, lightPalette, type Palette } from './palettes';

export type ColorScheme = 'dark' | 'light';
export type ColorSchemePreference = ColorScheme | 'system';

/**
 * Picks the scheme to render. Light is the product default, so an unknown
 * system scheme falls back to light rather than dark.
 */
export function resolveColorScheme(
  preference: ColorSchemePreference,
  systemScheme: string | null | undefined,
): ColorScheme {
  if (preference !== 'system') return preference;
  return systemScheme === 'dark' ? 'dark' : 'light';
}

export function paletteFor(scheme: ColorScheme): Palette {
  return scheme === 'light' ? lightPalette : darkPalette;
}
