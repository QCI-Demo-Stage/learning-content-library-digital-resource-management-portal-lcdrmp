import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@/theme';
import type { ThemeMode } from '@/theme';

interface ProvidersProps {
  children: ReactNode;
  route?: string;
  themeMode?: ThemeMode;
}

function Providers({ children, route = '/', themeMode = 'light' }: ProvidersProps) {
  return (
    <MemoryRouter initialEntries={[route]}>
      <ThemeProvider defaultMode={themeMode}>{children}</ThemeProvider>
    </MemoryRouter>
  );
}

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  route?: string;
  themeMode?: ThemeMode;
}

export function renderWithProviders(
  ui: ReactElement,
  { route = '/', themeMode = 'light', ...options }: CustomRenderOptions = {},
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <Providers route={route} themeMode={themeMode}>
        {children}
      </Providers>
    ),
    ...options,
  });
}

export * from '@testing-library/react';
