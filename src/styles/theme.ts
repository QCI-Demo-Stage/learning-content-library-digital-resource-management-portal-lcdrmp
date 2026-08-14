/**
 * Design tokens and theme definitions for HEDCSP.
 * Color pairs are validated against WCAG 2.1 AA (4.5:1 for normal text).
 */

export type ThemeMode = 'light' | 'dark';

export interface ThemeTokens {
  mode: ThemeMode;
  colors: {
    background: string;
    surface: string;
    surfaceMuted: string;
    text: string;
    textMuted: string;
    border: string;
    primary: string;
    primaryHover: string;
    primaryContrast: string;
    accent: string;
    focus: string;
    danger: string;
    success: string;
  };
  fonts: {
    display: string;
    body: string;
  };
  space: {
    xs: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    '2xl': string;
  };
  radii: {
    sm: string;
    md: string;
    lg: string;
  };
  shadows: {
    sm: string;
    md: string;
  };
  breakpoints: {
    mobile: string;
    tablet: string;
    desktop: string;
  };
}

/** Light theme — slate text on warm-neutral surfaces; teal primary (AA). */
export const lightTheme: ThemeTokens = {
  mode: 'light',
  colors: {
    background: '#f3f6f8',
    surface: '#ffffff',
    surfaceMuted: '#e8eef2',
    text: '#15202b',
    textMuted: '#4a5b6a',
    border: '#c5d0da',
    primary: '#0b6e6e',
    primaryHover: '#085858',
    primaryContrast: '#ffffff',
    accent: '#c45c26',
    focus: '#0b6e6e',
    danger: '#b42318',
    success: '#067647',
  },
  fonts: {
    display: '"Libre Franklin", "Segoe UI", sans-serif',
    body: '"IBM Plex Sans", "Segoe UI", sans-serif',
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
  shadows: {
    sm: '0 1px 2px rgba(21, 32, 43, 0.08)',
    md: '0 8px 24px rgba(21, 32, 43, 0.1)',
  },
  breakpoints: {
    mobile: '0px',
    tablet: '768px',
    desktop: '1024px',
  },
};

/** Dark theme — light text on deep slate; brighter teal for AA contrast. */
export const darkTheme: ThemeTokens = {
  ...lightTheme,
  mode: 'dark',
  colors: {
    background: '#0f171e',
    surface: '#18232d',
    surfaceMuted: '#22303c',
    text: '#eef3f7',
    textMuted: '#a8b7c4',
    border: '#3a4b5a',
    primary: '#3dbdbd',
    primaryHover: '#5dcccc',
    primaryContrast: '#0f171e',
    accent: '#e08a55',
    focus: '#3dbdbd',
    danger: '#f97066',
    success: '#47cd89',
  },
  shadows: {
    sm: '0 1px 2px rgba(0, 0, 0, 0.35)',
    md: '0 8px 24px rgba(0, 0, 0, 0.45)',
  },
};

export const themes = {
  light: lightTheme,
  dark: darkTheme,
} as const;
