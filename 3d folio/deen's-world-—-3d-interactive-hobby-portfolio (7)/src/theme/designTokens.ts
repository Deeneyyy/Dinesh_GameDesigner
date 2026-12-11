/**
 * Centralized Design Tokens for Deen's Workspace — Warm Natural Editorial (Material Design 3 Foundation)
 * Shared across HTML/CSS UI, Virtual Game Design OS, and Three.js 3D interaction highlights.
 */

export const editorialPalette = {
  warmIvory: '#FAF7F2',
  softParchment: '#F3EFE7',
  sandstone: '#E5DDD0',
  walnut: '#6E4F37',
  deepWalnut: '#523926',
  espresso: '#36332E',
  charcoal: '#1E1E1B',
  graphite: '#32322D',
  mutedSage: '#8A9A7B',
  deepOlive: '#3A4733',
  softBrass: '#C8AE88',
  mutedText: '#BFB8AC',
} as const;

export const mdTokens = {
  primary: '#3A4733',
  onPrimary: '#FAF7F2',
  primaryContainer: '#E6EBE0',
  onPrimaryContainer: '#1F261B',

  secondary: '#6E4F37',
  onSecondary: '#FAF7F2',
  secondaryContainer: '#EFE5D8',
  onSecondaryContainer: '#332215',

  tertiary: '#C8AE88',
  onTertiary: '#1F1B16',

  background: '#FAF7F2',
  onBackground: '#1C1B18',

  surface: '#F3EFE7',
  surfaceContainer: '#EBE5D9',
  surfaceContainerHigh: '#E2DACB',

  outline: '#8C8375',
  outlineVariant: '#DFD5C5',

  darkBackground: '#1E1E1B',
  darkSurface: '#262622',
  darkSurfaceContainer: '#32322D',
  darkOnSurface: '#FAF7F2',
  darkMuted: '#DFD9CE',

  stateHover: '#2F3B29',
  stateFocus: '#8A9A7B',
  stateActive: '#273122',
  stateDisabled: '#9C9588',
  stateSelected: '#3A4733',

  error: '#B84434',
  success: '#4E6E42',
  loading: '#8A9A7B',
} as const;

export const designTokens = {
  background: '#1E1E1B',
  backgroundElevated: '#262622',
  bgSecondary: '#36332E',
  panel: '#E5DDD0',
  bgElevated: '#32322D',
  panelElevated: '#F3EFE7',
  bgHover: '#3D3D37',
  textPrimary: '#FAF7F2',
  textSecondary: '#EAE4DC',
  textMuted: '#BFB8AC',
  accentPrimary: '#2EC4B6',
  accentHoverCyan: '#3CE8DB',
  accentWarmAmber: '#F2B84B',
  accentDeep: '#0D5C63',
  accentSecondary: '#D96B43',
  softBrass: '#C8AE88',
  divider: '#32322D',
  borderSubtle: '#8C8375',
  neutralHighlight: '#FAF7F2',
  metalAccent: '#DCE2EA',
  woodNatural: '#904428',
  warmWood: '#904428',
  warmLight: '#C8AE88',
} as const;

export const designTokensHex = {
  background: 0x1e1e1b,
  backgroundElevated: 0x262622,
  bgSecondary: 0x36332e,
  panel: 0xe5ddd0,
  bgElevated: 0x32322d,
  panelElevated: 0xf3efe7,
  bgHover: 0x3d3d37,
  textPrimary: 0xfaf7f2,
  textSecondary: 0xeae4dc,
  textMuted: 0xbfb8ac,
  accentPrimary: 0x2ec4b6,
  accentHoverCyan: 0x3ce8db,
  accentWarmAmber: 0xf2b84b,
  accentDeep: 0x0d5c63,
  accentSecondary: 0xd96b43,
  softBrass: 0xc8ae88,
  divider: 0x32322d,
  borderSubtle: 0x8c8375,
  neutralHighlight: 0xfaf7f2,
  metalAccent: 0xdce2ea,
  woodNatural: 0x904428,
  warmWood: 0x904428,
  warmLight: 0xc8ae88,
} as const;

export const workspaceIdentity = {
  welcomeKicker: 'WELCOME TO THE WORKSPACE',
  welcomeLine: 'WELCOME TO THE WORKSPACE',
  wordmark: 'WORKSPACE',
  subtitle: 'AN INTERACTIVE CREATIVE SPACE',
  ownerName: 'DINESH A',
  ownerFullTitle: 'Dinesh A · Game Designer & Interactive Systems Architect',
  pcLabel: 'I FIX MY OWN PC',
  monitorIdleHint: 'CLICK THE MONITOR TO ENTER',
  monitorEnterCta: 'ENTER WORKSPACE',
} as const;
