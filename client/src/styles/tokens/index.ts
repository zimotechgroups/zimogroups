/**
 * Central Design Tokens for ZIMO Groups
 * 
 * STRICT BRANDING REQUIREMENT:
 * No hardcoded hex or RGB colors in components.
 * All UI must adhere to these tokens directly or through configured Tailwind utility classes.
 */

export const colours = {
  // Deep Violet Primary Palette
  primary: '#2E1065',
  primaryHover: '#3B0764',
  primaryDark: '#1E0845',
  primaryLight: '#4C1D95',
  primarySurface: '#F5F3FF',
  primaryBorder: '#DDD6FE',

  // Pure White
  white: '#FFFFFF',

  // Light Grey Backgrounds & Surfaces
  lightGrey: '#F8FAFC',
  lightGreySurface: '#F1F5F9',
  lightGreyBorder: '#E2E8F0',

  // Charcoal Grey Typography & Contrast
  charcoal: '#1E293B',
  charcoalDark: '#0F172A',
  charcoalLight: '#334155',
  charcoalMuted: '#64748B',

  // Silver Metallic Accents
  silverMetallic: '#D8DEE9',
  silverBorder: '#CBD5E1',
} as const;

export const typography = {
  fonts: {
    sans: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  },
  scale: {
    xs: '0.75rem',    // 12px
    sm: '0.875rem',   // 14px
    base: '1rem',     // 16px
    lg: '1.125rem',   // 18px
    xl: '1.25rem',    // 20px
    '2xl': '1.5rem',  // 24px
    '3xl': '1.875rem',// 30px
    '4xl': '2.25rem', // 36px
    '5xl': '3rem',    // 48px
  },
  weights: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    extrabold: '800',
  },
  lineHeights: {
    tight: '1.25',
    snug: '1.375',
    normal: '1.5',
    relaxed: '1.625',
    loose: '2',
  },
} as const;

export const spacing = {
  0: '0px',
  1: '0.25rem', // 4px
  2: '0.5rem',  // 8px
  3: '0.75rem', // 12px
  4: '1rem',    // 16px
  5: '1.25rem', // 20px
  6: '1.5rem',  // 24px
  8: '2rem',    // 32px
  10: '2.5rem', // 40px
  12: '3rem',   // 48px
  16: '4rem',   // 64px
  20: '5rem',   // 80px
  24: '6rem',   // 96px
} as const;

export const radii = {
  none: '0px',
  sm: '0.25rem',  // 4px
  md: '0.375rem', // 6px
  lg: '0.5rem',   // 8px
  xl: '0.75rem',  // 12px
  '2xl': '1rem',  // 16px
  full: '9999px',
} as const;

export const shadows = {
  none: 'none',
  subtle: '0 1px 3px 0 rgba(0, 0, 0, 0.05), 0 1px 2px 0 rgba(0, 0, 0, 0.03)',
  card: '0 4px 6px -1px rgba(0, 0, 0, 0.06), 0 2px 4px -1px rgba(0, 0, 0, 0.04)',
  elevated: '0 10px 15px -3px rgba(46, 16, 101, 0.08), 0 4px 6px -2px rgba(46, 16, 101, 0.04)',
  inner: 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)',
} as const;

export const breakpoints = {
  xs: '320px',
  sm: '375px',
  md: '768px',
  lg: '1024px',
  xl: '1366px',
  '2xl': '1920px',
} as const;

export const tokens = {
  colours,
  typography,
  spacing,
  radii,
  shadows,
  breakpoints,
} as const;

export default tokens;

