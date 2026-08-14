import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  darkTheme,
  lightTheme,
  type ThemeMode,
  type ThemeTokens,
} from '@/styles/theme';

interface ThemeContextValue {
  theme: ThemeTokens;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

const STORAGE_KEY = 'hedcsp-theme-mode';

function applyThemeVariables(theme: ThemeTokens): void {
  const root = document.documentElement;
  root.dataset.theme = theme.mode;

  const { colors, fonts, space, radii, shadows, breakpoints } = theme;

  root.style.setProperty('--color-background', colors.background);
  root.style.setProperty('--color-surface', colors.surface);
  root.style.setProperty('--color-surface-muted', colors.surfaceMuted);
  root.style.setProperty('--color-text', colors.text);
  root.style.setProperty('--color-text-muted', colors.textMuted);
  root.style.setProperty('--color-border', colors.border);
  root.style.setProperty('--color-primary', colors.primary);
  root.style.setProperty('--color-primary-hover', colors.primaryHover);
  root.style.setProperty('--color-primary-contrast', colors.primaryContrast);
  root.style.setProperty('--color-accent', colors.accent);
  root.style.setProperty('--color-focus', colors.focus);
  root.style.setProperty('--color-danger', colors.danger);
  root.style.setProperty('--color-success', colors.success);

  root.style.setProperty('--font-display', fonts.display);
  root.style.setProperty('--font-body', fonts.body);

  root.style.setProperty('--space-xs', space.xs);
  root.style.setProperty('--space-sm', space.sm);
  root.style.setProperty('--space-md', space.md);
  root.style.setProperty('--space-lg', space.lg);
  root.style.setProperty('--space-xl', space.xl);
  root.style.setProperty('--space-2xl', space['2xl']);

  root.style.setProperty('--radius-sm', radii.sm);
  root.style.setProperty('--radius-md', radii.md);
  root.style.setProperty('--radius-lg', radii.lg);

  root.style.setProperty('--shadow-sm', shadows.sm);
  root.style.setProperty('--shadow-md', shadows.md);

  root.style.setProperty('--bp-mobile', breakpoints.mobile);
  root.style.setProperty('--bp-tablet', breakpoints.tablet);
  root.style.setProperty('--bp-desktop', breakpoints.desktop);
}

function getInitialMode(defaultMode: ThemeMode): ThemeMode {
  if (typeof window === 'undefined') {
    return defaultMode;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }

  if (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }

  return defaultMode;
}

interface ThemeProviderProps {
  children: ReactNode;
  defaultMode?: ThemeMode;
}

export function ThemeProvider({
  children,
  defaultMode = 'light',
}: ThemeProviderProps) {
  const [mode, setModeState] = useState<ThemeMode>(() =>
    getInitialMode(defaultMode),
  );

  const theme = mode === 'dark' ? darkTheme : lightTheme;

  useEffect(() => {
    applyThemeVariables(theme);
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

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

// Hook co-located with provider for DX; safe for Fast Refresh consumers.
// eslint-disable-next-line react-refresh/only-export-components -- intentional
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
