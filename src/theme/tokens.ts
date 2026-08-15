export type ThemeMode = 'light' | 'dark';

/**
 * Design tokens for HEDCSP.
 * Contrast targets: WCAG 2.1 AA (normal text ≥ 4.5:1, UI/graphics ≥ 3:1).
 *
 * Light: text #102a2e on background #f4f7f8 ≈ 14:1
 * Light: primary #0b6e6b on white ≈ 5.5:1
 * Dark: text #e8f1f2 on background #0d1b1e ≈ 15:1
 * Dark: primary #3dbdb8 on dark surface ≈ 8:1
 */
export const lightTheme = {
  mode: 'light' as const,
  colors: {
    background: '#f4f7f8',
    surface: '#ffffff',
    surfaceMuted: '#e8eef0',
    text: '#102a2e',
    textMuted: '#3d565b',
    border: '#c5d2d6',
    primary: '#0b6e6b',
    primaryHover: '#085855',
    primaryContrast: '#ffffff',
    accent: '#b45309',
    focus: '#0b6e6b',
    danger: '#b42318',
    success: '#067647',
  },
  typography: {
    fontFamily: '"Source Sans 3", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    fontFamilyDisplay: '"IBM Plex Sans", "Source Sans 3", sans-serif',
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '1rem',
    lg: '1.5rem',
    xl: '2rem',
    '2xl': '3rem',
  },
  breakpoints: {
    mobile: 0,
    tablet: 768,
    desktop: 1024,
  },
  radii: {
    sm: '0.25rem',
    md: '0.5rem',
    lg: '0.75rem',
  },
  shadows: {
    sm: '0 1px 2px rgba(16, 42, 46, 0.08)',
    md: '0 4px 12px rgba(16, 42, 46, 0.1)',
  },
} as const;

export const darkTheme = {
  ...lightTheme,
  mode: 'dark' as const,
  colors: {
    background: '#0d1b1e',
    surface: '#15272b',
    surfaceMuted: '#1e3439',
    text: '#e8f1f2',
    textMuted: '#a9c0c4',
    border: '#2f474c',
    primary: '#3dbdb8',
    primaryHover: '#5ecac6',
    primaryContrast: '#0d1b1e',
    accent: '#f0a35a',
    focus: '#3dbdb8',
    danger: '#f97066',
    success: '#47cd89',
  },
} as const;

export type AppTheme = typeof lightTheme | typeof darkTheme;

export function getTheme(mode: ThemeMode): AppTheme {
  return mode === 'dark' ? darkTheme : lightTheme;
}
