// Design tokens from the "Metro, but grown up" proposal: one accent, an ink
// ground for the active session, and the city's own signage colours for zones.
export const colors = {
  accent: '#0B7A84',
  text: '#10191C',
  muted: '#5B6B70',
  faint: '#8A979C',
  paper: '#F2F5F6',
  line: '#D4DCDF',
  background: '#FFFFFF',
  textOnDark: '#FFFFFF',
  danger: '#D9342B',
  success: '#4ADE80',
  /** Dark ground of the active-session screen and its raised cards. */
  ink: '#0F1F24',
  inkRaised: '#17303A',
  inkMuted: '#9FB1B6',
  inkAccent: '#9FDBE0',
  inkTrack: '#3A5560',
};

/** Fill of a selected zone chip, keyed by zone group; also the dot next to a group label. */
export const zoneColors: Record<string, string> = {
  A0: '#E8731A',
  A: '#D9342B',
  B: '#B8860B',
  C: '#2E8B57',
  D: '#5B6B70',
};

export function zoneColor(group?: string): string {
  return (group && zoneColors[group]) || colors.accent;
}

/** Inter, loaded in App.tsx; the strings are the family names expo-font registers. */
export const font = {
  light: 'Inter_300Light',
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

/** The type scale: label, help, body, heading, timer. */
export const type = {
  label: { fontFamily: font.bold, fontSize: 12, letterSpacing: 1.2, textTransform: 'uppercase' as const },
  help: { fontFamily: font.regular, fontSize: 14, lineHeight: 20 },
  body: { fontFamily: font.medium, fontSize: 16 },
  heading: { fontFamily: font.light, fontSize: 36, lineHeight: 40, letterSpacing: -0.7 },
  timer: { fontFamily: font.light, fontSize: 92, lineHeight: 92, letterSpacing: -3.7 },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
};

export const radius = {
  field: 14,
  chip: 10,
  plate: 6,
  button: 14,
};
