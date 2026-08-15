/* eslint-disable react-refresh/only-export-components -- test utilities */
import type { ReactElement, ReactNode } from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { MemoryRouter, type MemoryRouterProps } from 'react-router-dom';
import { ThemeProvider } from '@/theme';
import type { ThemeMode } from '@/theme/tokens';

interface ProvidersProps {
  children: ReactNode;
  routeEntries?: MemoryRouterProps['initialEntries'];
  themeMode?: ThemeMode;
}

function AllProviders({ children, routeEntries = ['/'], themeMode = 'light' }: ProvidersProps) {
  return (
    <MemoryRouter initialEntries={routeEntries}>
      <ThemeProvider defaultMode={themeMode}>{children}</ThemeProvider>
    </MemoryRouter>
  );
}

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  routeEntries?: MemoryRouterProps['initialEntries'];
  themeMode?: ThemeMode;
}

export function renderWithProviders(
  ui: ReactElement,
  { routeEntries, themeMode, ...options }: CustomRenderOptions = {},
) {
  return render(ui, {
    wrapper: ({ children }) => (
      <AllProviders
        {...(routeEntries ? { routeEntries } : {})}
        {...(themeMode ? { themeMode } : {})}
      >
        {children}
      </AllProviders>
    ),
    ...options,
  });
}

export { screen, within, waitFor, fireEvent, act } from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
