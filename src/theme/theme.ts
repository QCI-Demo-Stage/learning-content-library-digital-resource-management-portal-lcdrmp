/**
 * HEDCSP design tokens.
 * Color pairs are tuned for WCAG 2.1 AA contrast (normal text ≥ 4.5:1).
 */
export const lightTheme = {
  name: 'light' as const,
  colors: {
    /** Deep teal — primary brand surface / text on light */
    brand: '#0B4F6C',
    /** Brand on dark surfaces */
    brandOnDark: '#7EC8DB',
    /** Interactive accent (links, focus) — AA on surface */
    accent: '#0A6B7C',
    accentHover: '#085A68',
    /** Page background */
    surface: '#F3F7F9',
    surfaceElevated: '#FFFFFF',
    surfaceMuted: '#E4EEF2',
    /** Text — AA on surface (#F3F7F9) and elevated (#FFF) */
    text: '#102A33',
    textMuted: '#3A5560',
    textOnBrand: '#F3F7F9',
    /** Borders */
    border: '#C5D6DE',
    borderStrong: '#7A98A6',
    /** Semantic */
    focus: '#0A6B7C',
    success: '#1B6B3A',
    warning: '#8A5A00',
    danger: '#A12828',
  },
  fonts: {
    sans: '"Figtree", "Segoe UI", sans-serif',
    serif: '"Source Serif 4", Georgia, serif',
  },
  space: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
  },
  radii: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
  },
  breakpoints: {
    mobile: 0,
    tablet: 768,
    desktop: 1024,
  },
  maxWidth: '72rem',
} as const;

export const darkTheme = {
  ...lightTheme,
  name: 'dark' as const,
  colors: {
    brand: '#7EC8DB',
    brandOnDark: '#7EC8DB',
    accent: '#8FD4E4',
    accentHover: '#B0E0EC',
    surface: '#0C1C24',
    surfaceElevated: '#14303A',
    surfaceMuted: '#1A3A46',
    text: '#E8F4F8',
    textMuted: '#A8C4CE',
    textOnBrand: '#0C1C24',
    border: '#2A4A56',
    borderStrong: '#4A7080',
    focus: '#8FD4E4',
    success: '#6BCF8E',
    warning: '#E6B84D',
    danger: '#F07178',
  },
} as const;

export type AppTheme = typeof lightTheme | typeof darkTheme;
export type ThemeName = AppTheme['name'];

export function getTheme(name: ThemeName): AppTheme {
  return name === 'dark' ? darkTheme : lightTheme;
}
