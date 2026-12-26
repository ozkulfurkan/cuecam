// Brand palette · "Bordo": burgundy-tinted near-black surfaces with a rose
// accent that matches the burgundy and white app logo. The record button keeps
// its pure red; it stands apart by shape (round shutter) and placement.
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
  /** Faint accent wash behind accent icons (icon tiles, selected rows). */
  accentSoft: string;
  record: string;
  onRecord: string;
  /** Translucent backing for text drawn over the live camera (prompter, controls). */
  scrim: string;
  onScrim: string;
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
  accentSoft: 'rgba(214, 51, 90, 0.16)',
  record: '#FF3B30',
  onRecord: '#FFFFFF',
  scrim: 'rgba(12, 4, 8, 0.6)',
  onScrim: '#FFFFFF',
};

export const lightPalette: Palette = {
  background: '#FBF8F9',
  surface: '#FFFFFF',
  surfaceRaised: '#F3ECEF',
  border: '#E8DEE2',
  text: '#1A1014',
  textMuted: '#685A60',
  accent: '#A3183A',
  onAccent: '#FFFFFF',
  accentSoft: 'rgba(163, 24, 58, 0.10)',
  record: '#E5281E',
  onRecord: '#FFFFFF',
  // The camera image underneath is the same in both themes, so the scrim is too.
  scrim: 'rgba(12, 4, 8, 0.6)',
  onScrim: '#FFFFFF',
};
