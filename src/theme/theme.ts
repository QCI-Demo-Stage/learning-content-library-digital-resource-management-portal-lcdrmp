export type ColorScheme = 'light' | 'dark';

export interface ThemeTokens {
  colorScheme: ColorScheme;
  colors: {
    background: string;
    surface: string;
    surfaceElevated: string;
    border: string;
    text: string;
    textMuted: string;
    primary: string;
    primaryHover: string;
    primaryContrast: string;
    accent: string;
    accentContrast: string;
    focusRing: string;
    danger: string;
    success: string;
  };
  fonts: {
    brand: string;
    body: string;
  };
  breakpoints: {
    mobile: number;
    tablet: number;
    desktop: number;
  };
  spacing: {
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
}

/** Light theme — WCAG 2.1 AA contrast verified for text and interactive elements. */
export const lightTheme: ThemeTokens = {
  colorScheme: 'light',
  colors: {
    background: '#f2f6f5',
    surface: '#ffffff',
    surfaceElevated: '#e8f0ee',
    border: '#c5d4d0',
    text: '#14201c',
    textMuted: '#3d524c',
    primary: '#0a5c56',
    primaryHover: '#084a45',
    primaryContrast: '#ffffff',
    accent: '#9a3412',
    accentContrast: '#ffffff',
    focusRing: '#0a5c56',
    danger: '#b42318',
    success: '#067647',
  },
  fonts: {
    brand: '"Fraunces", "Georgia", serif',
    body: '"Figtree", "Segoe UI", sans-serif',
  },
  breakpoints: {
    mobile: 640,
    tablet: 768,
    desktop: 1024,
  },
  spacing: {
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
};

/** Dark theme — WCAG 2.1 AA contrast for dark surfaces. */
export const darkTheme: ThemeTokens = {
  ...lightTheme,
  colorScheme: 'dark',
  colors: {
    background: '#0d1614',
    surface: '#152420',
    surfaceElevated: '#1e322c',
    border: '#2f4a43',
    text: '#e8f2ef',
    textMuted: '#a8c0b8',
    primary: '#5dccc3',
    primaryHover: '#7ad9d1',
    primaryContrast: '#0d1614',
    accent: '#fb923c',
    accentContrast: '#0d1614',
    focusRing: '#5dccc3',
    danger: '#f97066',
    success: '#47cd89',
  },
};

export function applyThemeToDocument(theme: ThemeTokens): void {
  const root = document.documentElement;
  root.dataset['theme'] = theme.colorScheme;
  root.style.setProperty('--color-background', theme.colors.background);
  root.style.setProperty('--color-surface', theme.colors.surface);
  root.style.setProperty('--color-surface-elevated', theme.colors.surfaceElevated);
  root.style.setProperty('--color-border', theme.colors.border);
  root.style.setProperty('--color-text', theme.colors.text);
  root.style.setProperty('--color-text-muted', theme.colors.textMuted);
  root.style.setProperty('--color-primary', theme.colors.primary);
  root.style.setProperty('--color-primary-hover', theme.colors.primaryHover);
  root.style.setProperty('--color-primary-contrast', theme.colors.primaryContrast);
  root.style.setProperty('--color-accent', theme.colors.accent);
  root.style.setProperty('--color-accent-contrast', theme.colors.accentContrast);
  root.style.setProperty('--color-focus-ring', theme.colors.focusRing);
  root.style.setProperty('--color-danger', theme.colors.danger);
  root.style.setProperty('--color-success', theme.colors.success);
  root.style.setProperty('--font-brand', theme.fonts.brand);
  root.style.setProperty('--font-body', theme.fonts.body);
  root.style.setProperty('--bp-mobile', `${theme.breakpoints.mobile}px`);
  root.style.setProperty('--bp-tablet', `${theme.breakpoints.tablet}px`);
  root.style.setProperty('--bp-desktop', `${theme.breakpoints.desktop}px`);
}
