import { render, screen } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { DashboardPage } from '../DashboardPage';

expect.extend(toHaveNoViolations);

describe('DashboardPage', () => {
  it('renders semantic dashboard regions and quick actions', () => {
    render(<DashboardPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Dashboard' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Device status summary' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Recent devices' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /browse device inventory/i }),
    ).toHaveAttribute('href', '#devices');
  });

  it('uses a responsive summary grid', () => {
    const { container } = render(<DashboardPage />);
    expect(
      container.querySelector('.grid.dashboard-page__summary'),
    ).not.toBeNull();
    expect(container.querySelectorAll('.dashboard-page__stat')).toHaveLength(4);
  });

  it('has no axe accessibility violations', async () => {
    const { container } = render(<DashboardPage />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
