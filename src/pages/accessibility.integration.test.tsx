import { axe } from 'jest-axe';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '@/App';
import { DevicesPage } from '@/pages/DevicesPage';
import { renderWithProviders, screen } from '@/test/test-utils';

describe('Accessible portal pages integration', () => {
  it('renders the dashboard route without accessibility violations', async () => {
    const { container } = renderWithProviders(<App />);

    expect(screen.getByRole('heading', { name: /operations dashboard/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders the devices route with filter controls', async () => {
    const { container } = renderWithProviders(
      <Routes>
        <Route path="/devices" element={<DevicesPage />} />
      </Routes>,
      { route: '/devices' },
    );

    expect(screen.getByRole('heading', { name: /device inventory/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/search devices/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/status filter/i)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('marks the active navigation item for the settings route', () => {
    renderWithProviders(<App />, { route: '/settings' });

    expect(screen.getByRole('link', { name: /^settings$/i })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('heading', { name: /portal settings/i })).toBeInTheDocument();
  });
});
