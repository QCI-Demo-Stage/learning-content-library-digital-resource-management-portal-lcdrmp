import { render, type RenderOptions } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { ThemeProvider } from '@/theme/ThemeProvider';

/* eslint-disable react-refresh/only-export-components -- test utilities */
function AllProviders({ children }: { children: ReactNode }) {
  return <ThemeProvider defaultMode="light">{children}</ThemeProvider>;
}

export function renderWithProviders(
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>,
) {
  return render(ui, { wrapper: AllProviders, ...options });
}

export { screen, within, waitFor, fireEvent } from '@testing-library/react';
/* eslint-enable react-refresh/only-export-components */
