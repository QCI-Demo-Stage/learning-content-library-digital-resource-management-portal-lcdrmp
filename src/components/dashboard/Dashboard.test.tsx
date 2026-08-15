import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Dashboard } from './Dashboard';
import { devices, getDeviceSummaryStats } from '@/data/devices';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithProviders } from '@/test/test-utils';

describe('Dashboard', () => {
  const stats = getDeviceSummaryStats(devices);

  it('uses a responsive grid region with summary cards and recent devices', () => {
    const { container } = renderWithProviders(
      <Dashboard stats={stats} recentDevices={devices.slice(0, 3)} />,
    );

    expect(screen.getByRole('region', { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/fleet summary/i)).toBeInTheDocument();
    expect(container.querySelector('.grid')).not.toBeNull();
    expect(screen.getByRole('listbox')).toBeInTheDocument();
  });

  it('exposes keyboard-focusable summary links', () => {
    renderWithProviders(<Dashboard stats={stats} recentDevices={devices.slice(0, 2)} />);

    const totalLink = screen.getByRole('link', { name: /view total devices/i });
    totalLink.focus();
    expect(totalLink).toHaveFocus();
  });

  it('has no critical accessibility violations', async () => {
    const { container } = renderWithProviders(
      <Dashboard stats={stats} recentDevices={devices.slice(0, 2)} />,
    );
    await expectNoA11yViolations(container);
  });
});
