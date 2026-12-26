// Brand palette · "Bordo & white": white screens with burgundy titles, buttons
// and tab bar, matching the app logo (the app default). The dark palette keeps
// the same accents on burgundy-tinted dark surfaces. The record button keeps its
// pure red; it stands apart by shape (round shutter) and placement.
// Both palettes must share the same keys.
export type Palette = {
  background: string;
  surface: string;
  surfaceRaised: string;
  border: string;
  text: string;
  textMuted: string;
  accent: string;
  onAccent: string;
  /** Less prominent content on the accent color (inactive tabs). */
  onAccentMuted: string;
  /** Faint accent wash behind accent icons (icon tiles, selected rows). */
  accentSoft: string;
  record: string;
  onRecord: string;
  /** Translucent backing for text drawn over the live camera (prompter, controls). */
  scrim: string;
  onScrim: string;
  /** Unfilled part of a slider drawn on the scrim. */
  scrimTrack: string;
};

// The camera image underneath is the same in both themes, so these are too.
// Dense enough for white text to stay readable over a bright picture.
const overCamera = {
  scrim: 'rgba(74, 8, 24, 0.7)',
  onScrim: '#FFFFFF',
  scrimTrack: 'rgba(255, 255, 255, 0.35)',
};

export const darkPalette: Palette = {
  background: '#0E0A0C',
  surface: '#1A1216',
  surfaceRaised: '#261B21',
  border: '#33252C',
  text: '#F8F3F5',
  textMuted: '#A8999E',
  accent: '#D6335A',
  onAccent: '#FFFFFF',
  onAccentMuted: '#F6D5DD',
  accentSoft: 'rgba(214, 51, 90, 0.16)',
  record: '#FF3B30',
  onRecord: '#FFFFFF',
  ...overCamera,
};

export const lightPalette: Palette = {
  background: '#FFF9FA',
  surface: '#FFFFFF',
  surfaceRaised: '#F8E9ED',
  border: '#EFD9DF',
  text: '#2B0A13',
  textMuted: '#7A5560',
  accent: '#8A1538',
  onAccent: '#FFFFFF',
  onAccentMuted: '#E3B9C4',
  accentSoft: 'rgba(138, 21, 56, 0.10)',
  record: '#E5281E',
  onRecord: '#FFFFFF',
  ...overCamera,
};
