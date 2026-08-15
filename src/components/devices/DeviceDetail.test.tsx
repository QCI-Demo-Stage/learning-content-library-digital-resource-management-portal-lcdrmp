import { screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { DeviceDetail } from './DeviceDetail';
import { devices } from '@/data/devices';
import { renderWithProviders } from '@/test/test-utils';

describe('DeviceDetail', () => {
  const device = devices[0]!;

  it('renders semantic detail regions and labeled actions', () => {
    renderWithProviders(<DeviceDetail device={device} />);

    expect(screen.getByRole('heading', { level: 1, name: device.name })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveAccessibleName(/device status/i);
    expect(screen.getByRole('button', { name: /request ota update/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /open configuration/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view documentation/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /overview/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /configuration/i })).toBeInTheDocument();
  });

  it('has no serious accessibility violations', async () => {
    const { container } = renderWithProviders(<DeviceDetail device={device} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
