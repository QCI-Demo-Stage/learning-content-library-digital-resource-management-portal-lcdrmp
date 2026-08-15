import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { getTheme, type ThemeMode } from './tokens';
import { ThemeContext } from './themeContext';

const STORAGE_KEY = 'hedcsp-theme-mode';

function applyCssVariables(theme: ReturnType<typeof getTheme>): void {
  const root = document.documentElement;
  root.dataset.theme = theme.mode;

  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(`--color-${toKebab(key)}`, value);
  });
  Object.entries(theme.spacing).forEach(([key, value]) => {
    root.style.setProperty(`--space-${key}`, value);
  });
  Object.entries(theme.radii).forEach(([key, value]) => {
    root.style.setProperty(`--radius-${key}`, value);
  });
  Object.entries(theme.shadows).forEach(([key, value]) => {
    root.style.setProperty(`--shadow-${key}`, value);
  });

  root.style.setProperty('--font-family', theme.typography.fontFamily);
  root.style.setProperty('--font-family-display', theme.typography.fontFamilyDisplay);
  root.style.setProperty('--bp-tablet', `${theme.breakpoints.tablet}px`);
  root.style.setProperty('--bp-desktop', `${theme.breakpoints.desktop}px`);
}

function toKebab(value: string): string {
  return value.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

function readInitialMode(): ThemeMode {
  if (typeof window === 'undefined') {
    return 'light';
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

interface ThemeProviderProps {
  children: ReactNode;
  defaultMode?: ThemeMode;
}

export function ThemeProvider({ children, defaultMode }: ThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(() => defaultMode ?? readInitialMode());

  const theme = useMemo(() => getTheme(mode), [mode]);

  useEffect(() => {
    applyCssVariables(theme);
    window.localStorage.setItem(STORAGE_KEY, mode);
  }, [theme, mode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((current) => (current === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo(
    () => ({
      theme,
      mode,
      setMode,
      toggleMode,
    }),
    [theme, mode, setMode, toggleMode],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
