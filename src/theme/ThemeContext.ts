import { createContext } from 'react';
import type { AppTheme, ThemeName } from './theme';

export interface ThemeContextValue {
  theme: AppTheme;
  themeName: ThemeName;
  setThemeName: (name: ThemeName) => void;
  toggleTheme: () => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
