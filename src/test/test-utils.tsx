import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom';
import { ThemeProvider, type ThemeMode } from '@/theme';

interface ProvidersProps {
  children: ReactNode;
  initialEntries?: MemoryRouterProps['initialEntries'];
  themeMode?: ThemeMode;
}

function Providers({ children, initialEntries = ['/'], themeMode = 'light' }: ProvidersProps) {
  return (
    <ThemeProvider defaultMode={themeMode}>
      <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
    </ThemeProvider>
  );
}

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntries?: MemoryRouterProps['initialEntries'];
  themeMode?: ThemeMode;
}

export function renderWithProviders(ui: ReactElement, options: CustomRenderOptions = {}) {
  const { initialEntries = ['/'], themeMode = 'light', ...renderOptions } = options;
  return render(ui, {
    wrapper: ({ children }) => (
      <Providers initialEntries={initialEntries} themeMode={themeMode}>
        {children}
      </Providers>
    ),
    ...renderOptions,
  });
}

export * from '@testing-library/react';
