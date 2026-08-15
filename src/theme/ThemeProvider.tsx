import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ThemeContext } from './ThemeContext';
import { getTheme, type AppTheme, type ThemeName } from './theme';

const STORAGE_KEY = 'hedcsp-theme';

function applyThemeToDocument(theme: AppTheme): void {
  const root = document.documentElement;
  root.dataset['theme'] = theme.name;

  const { colors, fonts, space, radii } = theme;
  root.style.setProperty('--color-brand', colors.brand);
  root.style.setProperty('--color-brand-on-dark', colors.brandOnDark);
  root.style.setProperty('--color-accent', colors.accent);
  root.style.setProperty('--color-accent-hover', colors.accentHover);
  root.style.setProperty('--color-surface', colors.surface);
  root.style.setProperty('--color-surface-elevated', colors.surfaceElevated);
  root.style.setProperty('--color-surface-muted', colors.surfaceMuted);
  root.style.setProperty('--color-text', colors.text);
  root.style.setProperty('--color-text-muted', colors.textMuted);
  root.style.setProperty('--color-text-on-brand', colors.textOnBrand);
  root.style.setProperty('--color-border', colors.border);
  root.style.setProperty('--color-border-strong', colors.borderStrong);
  root.style.setProperty('--color-focus', colors.focus);
  root.style.setProperty('--color-success', colors.success);
  root.style.setProperty('--color-warning', colors.warning);
  root.style.setProperty('--color-danger', colors.danger);
  root.style.setProperty('--font-sans', fonts.sans);
  root.style.setProperty('--font-serif', fonts.serif);
  root.style.setProperty('--space-xs', space.xs);
  root.style.setProperty('--space-sm', space.sm);
  root.style.setProperty('--space-md', space.md);
  root.style.setProperty('--space-lg', space.lg);
  root.style.setProperty('--space-xl', space.xl);
  root.style.setProperty('--space-2xl', space['2xl']);
  root.style.setProperty('--radius-sm', radii.sm);
  root.style.setProperty('--radius-md', radii.md);
  root.style.setProperty('--radius-lg', radii.lg);
  root.style.setProperty('--layout-max-width', theme.maxWidth);
}

function readStoredTheme(): ThemeName {
  if (typeof window === 'undefined') {
    return 'light';
  }
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'dark' || stored === 'light') {
    return stored;
  }
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

interface ThemeProviderProps {
  children: ReactNode;
  initialTheme?: ThemeName;
}

export function ThemeProvider({
  children,
  initialTheme,
}: ThemeProviderProps): React.JSX.Element {
  const [themeName, setThemeNameState] = useState<ThemeName>(
    () => initialTheme ?? readStoredTheme(),
  );

  const theme = useMemo(() => getTheme(themeName), [themeName]);

  useEffect(() => {
    applyThemeToDocument(theme);
    window.localStorage.setItem(STORAGE_KEY, theme.name);
  }, [theme]);

  const setThemeName = useCallback((name: ThemeName) => {
    setThemeNameState(name);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeNameState((current) => (current === 'light' ? 'dark' : 'light'));
  }, []);

  const value = useMemo(
    () => ({ theme, themeName, setThemeName, toggleTheme }),
    [theme, themeName, setThemeName, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
