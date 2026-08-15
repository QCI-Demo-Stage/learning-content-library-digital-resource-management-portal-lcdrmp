import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DeviceDetail } from './DeviceDetail';
import { devices } from '@/data/devices';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithProviders } from '@/test/test-utils';

const device = devices[0]!;

describe('DeviceDetail', () => {
  it('renders semantic sections and actionable controls', async () => {
    const user = userEvent.setup();
    const onRequestUpdate = vi.fn();

    renderWithProviders(<DeviceDetail device={device} onRequestUpdate={onRequestUpdate} />);

    expect(screen.getByRole('heading', { level: 1, name: device.name })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /overview/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /configuration/i })).toBeInTheDocument();

    const requestButton = screen.getByRole('button', { name: /request ota update/i });
    expect(requestButton).toHaveAccessibleDescription(/queued for clinical engineering/i);

    await user.click(requestButton);
    expect(onRequestUpdate).toHaveBeenCalledWith(device.id);
  });

  it('supports keyboard activation of the primary action', async () => {
    const user = userEvent.setup();
    const onRequestUpdate = vi.fn();

    renderWithProviders(<DeviceDetail device={device} onRequestUpdate={onRequestUpdate} />);

    const requestButton = screen.getByRole('button', { name: /request ota update/i });
    requestButton.focus();
    await user.keyboard('{Enter}');
    expect(onRequestUpdate).toHaveBeenCalledTimes(1);
  });

  it('has no critical accessibility violations', async () => {
    const { container } = renderWithProviders(<DeviceDetail device={device} />);
    await expectNoA11yViolations(container);
  });
});
