/**
 * Strict Two-Font Typography System for Deen's Workspace:
 * - Primary: Manrope (headings, station titles, navigation, body, buttons, project titles, resume)
 * - Secondary: IBM Plex Mono (station numbers, coordinates, technical labels, status, metadata)
 */

export const typographyFamilies = {
  sans: "'Manrope', system-ui, -apple-system, sans-serif",
  mono: "'IBM Plex Mono', monospace",
} as const;

export const typographyScale = {
  mainIntro: {
    fontSize: 'clamp(2.125rem, 3.3vw, 3rem)', // 34px -> 48px
    fontWeight: 700,
    lineHeight: 1.08,
    letterSpacing: '-0.025em',
  },
  stationHeading: {
    fontSize: 'clamp(1.875rem, 2.9vw, 2.625rem)', // 30px -> 42px
    fontWeight: 700,
    lineHeight: 1.1,
    letterSpacing: '-0.022em',
  },
  secondaryHeading: {
    fontSize: 'clamp(1.3125rem, 1.8vw, 1.625rem)', // 21px -> 26px
    fontWeight: 600,
    lineHeight: 1.24,
    letterSpacing: '-0.015em',
  },
  projectTitle: {
    fontSize: 'clamp(1.1875rem, 1.5vw, 1.375rem)', // 19px -> 22px
    fontWeight: 700,
    lineHeight: 1.2,
    letterSpacing: '-0.015em',
  },
  body: {
    fontSize: 'clamp(0.9375rem, 1.08vw, 1rem)', // 15px -> 16px
    fontWeight: 400,
    lineHeight: 1.62,
    letterSpacing: '0em',
  },
  supporting: {
    fontSize: 'clamp(0.8125rem, 0.95vw, 0.875rem)', // 13px -> 14px
    fontWeight: 400,
    lineHeight: 1.56,
    letterSpacing: '0em',
  },
  navigation: {
    fontSize: 'clamp(0.75rem, 0.88vw, 0.8125rem)', // 12px -> 13px
    fontWeight: 600,
    lineHeight: 1.2,
    letterSpacing: '0.04em',
  },
  metadata: {
    fontSize: 'clamp(0.625rem, 0.76vw, 0.6875rem)', // 10px -> 11px
    fontWeight: 500,
    lineHeight: 1.4,
    letterSpacing: '0.08em',
  },
} as const;

export const iconSizes = {
  metadata: 14,
  navigation: 16,
  control: 18,
  action: 20,
  standalone: 24,
  strokeWidth: 1.75,
} as const;
