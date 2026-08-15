import { axe } from 'jest-axe';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEVICES } from '../../data/devices';
import { renderWithProviders } from '../../test/test-utils';
import { DeviceDetailPage } from './DeviceDetailPage';

describe('DeviceDetailPage', () => {
  const device = DEVICES[1]!;

  it('has no detectable accessibility violations', async () => {
    const { container } = renderWithProviders(
      <DeviceDetailPage device={device} onBack={vi.fn()} onRequestUpdate={vi.fn()} />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it('exposes semantic headings and status for screen readers', () => {
    renderWithProviders(<DeviceDetailPage device={device} />);
    expect(screen.getByRole('heading', { level: 1, name: device.name })).toBeInTheDocument();
    expect(screen.getByRole('status').getAttribute('aria-label')).toMatch(/update available/i);
    expect(screen.getByRole('link', { name: device.supportContact })).toHaveAttribute(
      'href',
      `mailto:${device.supportContact}`,
    );
  });

  it('supports keyboard activation of back navigation', async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    renderWithProviders(<DeviceDetailPage device={device} onBack={onBack} />);

    const backButton = screen.getByRole('button', { name: /back to device list/i });
    backButton.focus();
    await user.keyboard('{Enter}');
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
