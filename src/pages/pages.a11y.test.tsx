import { screen } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import App from '@/App';
import { DeviceDetailPage } from '@/pages/DeviceDetailPage';
import { SettingsPage } from '@/pages/SettingsPage';
import { DevicesPage } from '@/pages/DevicesPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { Layout } from '@/components/layout';
import { renderWithProviders } from '@/test/test-utils';

describe('Portal page accessibility', () => {
  it('dashboard page meets axe WCAG 2.1 A/AA checks', async () => {
    const { container } = renderWithProviders(
      <Layout>
        <DashboardPage />
      </Layout>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('devices page meets axe WCAG 2.1 A/AA checks', async () => {
    const { container } = renderWithProviders(
      <Layout>
        <DevicesPage />
      </Layout>,
      { initialEntries: ['/devices'] },
    );
    expect(screen.getByRole('search')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('device detail page meets axe WCAG 2.1 A/AA checks', async () => {
    const { container } = renderWithProviders(
      <Layout>
        <Routes>
          <Route path="/devices/:deviceId" element={<DeviceDetailPage />} />
        </Routes>
      </Layout>,
      { initialEntries: ['/devices/dev-1001'] },
    );
    expect(screen.getByRole('heading', { name: /infusion pump a12/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('settings page meets axe WCAG 2.1 A/AA checks', async () => {
    const { container } = renderWithProviders(
      <Layout>
        <SettingsPage />
      </Layout>,
      { initialEntries: ['/settings'] },
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('routed app shell includes skip link and main landmark', () => {
    renderWithProviders(<App />);
    expect(screen.getByRole('link', { name: /skip to main content/i })).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });
});
