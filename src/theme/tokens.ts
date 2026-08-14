/**
 * HEDCSP design tokens.
 * Color pairs are chosen to meet WCAG 2.1 AA contrast (≥ 4.5:1 for body text).
 */
export type ThemeMode = 'light' | 'dark'

export interface ThemeTokens {
  mode: ThemeMode
  colors: {
    background: string
    surface: string
    surfaceElevated: string
    border: string
    text: string
    textMuted: string
    textInverse: string
    primary: string
    primaryHover: string
    primaryContrast: string
    accent: string
    accentContrast: string
    focus: string
    danger: string
    success: string
  }
  fonts: {
    body: string
    display: string
  }
  space: {
    xs: string
    sm: string
    md: string
    lg: string
    xl: string
    '2xl': string
  }
  radii: {
    sm: string
    md: string
    lg: string
  }
  breakpoints: {
    mobile: string
    tablet: string
    desktop: string
  }
}

export const lightTheme: ThemeTokens = {
  mode: 'light',
  colors: {
    // Deep teal primary on near-white — healthcare, calm, high contrast
    background: '#f3f7f6',
    surface: '#ffffff',
    surfaceElevated: '#e8f0ee',
    border: '#b7cbc6',
    text: '#0f1f1c', // ~16:1 on background
    textMuted: '#3d524d', // ≥4.5:1 on background
    textInverse: '#f3f7f6',
    primary: '#0d5c4d', // ≥7:1 on white
    primaryHover: '#09473c',
    primaryContrast: '#ffffff',
    accent: '#0a6e8a',
    accentContrast: '#ffffff',
    focus: '#c45c26',
    danger: '#a11d2e',
    success: '#1b6b3a',
  },
  fonts: {
    body: '"IBM Plex Sans", "Segoe UI", sans-serif',
    display: '"Source Serif 4", Georgia, serif',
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
    mobile: '640px',
    tablet: '768px',
    desktop: '1024px',
  },
}

export const darkTheme: ThemeTokens = {
  ...lightTheme,
  mode: 'dark',
  colors: {
    background: '#0c1614',
    surface: '#142421',
    surfaceElevated: '#1c2e2a',
    border: '#3a524c',
    text: '#e8f2ef', // ≥12:1 on background
    textMuted: '#a8bfb8', // ≥4.5:1 on background
    textInverse: '#0c1614',
    primary: '#5ecfb8', // ≥7:1 on dark bg for large text / UI
    primaryHover: '#7ad9c6',
    primaryContrast: '#0c1614',
    accent: '#6ec4db',
    accentContrast: '#0c1614',
    focus: '#e8a06a',
    danger: '#f07178',
    success: '#6dca8f',
  },
}

/** Apply theme tokens as CSS custom properties on a root element. */
export function applyThemeTokens(element: HTMLElement, theme: ThemeTokens): void {
  const { colors, fonts, space, radii, breakpoints } = theme

  element.style.setProperty('--color-background', colors.background)
  element.style.setProperty('--color-surface', colors.surface)
  element.style.setProperty('--color-surface-elevated', colors.surfaceElevated)
  element.style.setProperty('--color-border', colors.border)
  element.style.setProperty('--color-text', colors.text)
  element.style.setProperty('--color-text-muted', colors.textMuted)
  element.style.setProperty('--color-text-inverse', colors.textInverse)
  element.style.setProperty('--color-primary', colors.primary)
  element.style.setProperty('--color-primary-hover', colors.primaryHover)
  element.style.setProperty('--color-primary-contrast', colors.primaryContrast)
  element.style.setProperty('--color-accent', colors.accent)
  element.style.setProperty('--color-accent-contrast', colors.accentContrast)
  element.style.setProperty('--color-focus', colors.focus)
  element.style.setProperty('--color-danger', colors.danger)
  element.style.setProperty('--color-success', colors.success)

  element.style.setProperty('--font-body', fonts.body)
  element.style.setProperty('--font-display', fonts.display)

  element.style.setProperty('--space-xs', space.xs)
  element.style.setProperty('--space-sm', space.sm)
  element.style.setProperty('--space-md', space.md)
  element.style.setProperty('--space-lg', space.lg)
  element.style.setProperty('--space-xl', space.xl)
  element.style.setProperty('--space-2xl', space['2xl'])

  element.style.setProperty('--radius-sm', radii.sm)
  element.style.setProperty('--radius-md', radii.md)
  element.style.setProperty('--radius-lg', radii.lg)

  element.style.setProperty('--bp-mobile', breakpoints.mobile)
  element.style.setProperty('--bp-tablet', breakpoints.tablet)
  element.style.setProperty('--bp-desktop', breakpoints.desktop)

  element.dataset['theme'] = theme.mode
}
