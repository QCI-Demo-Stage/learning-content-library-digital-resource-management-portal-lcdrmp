import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { DeviceDetailPage } from '../DeviceDetailPage';
import { DEVICES } from '../../data/devices';

expect.extend(toHaveNoViolations);

describe('DeviceDetailPage', () => {
  it('renders device identity details with accessible labels', () => {
    render(<DeviceDetailPage device={DEVICES[0]} />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Infusion Pump A-12' }),
    ).toBeInTheDocument();
    expect(screen.getByText('SN-IP-4500-1001')).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: 'Breadcrumb' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('group', { name: 'Device actions' }),
    ).toBeInTheDocument();
  });

  it('announces missing devices as an alert', () => {
    render(<DeviceDetailPage device={undefined} />);
    expect(screen.getByRole('alert')).toHaveTextContent(/device not found/i);
    expect(
      screen.getByRole('link', { name: /back to devices/i }),
    ).toHaveAttribute('href', '#devices');
  });

  it('has no axe accessibility violations', async () => {
    const { container } = render(<DeviceDetailPage device={DEVICES[1]} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
