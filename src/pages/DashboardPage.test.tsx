import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { DashboardPage } from './DashboardPage';
import { renderWithProviders, screen } from '@/test/test-utils';

describe('DashboardPage', () => {
  it('renders semantic dashboard regions and summary tiles', () => {
    renderWithProviders(<DashboardPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: /operations dashboard/i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /fleet summary/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /6 total devices/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /browse device inventory/i })).toBeInTheDocument();
  });

  it('uses a responsive grid for summary tiles', () => {
    const { container } = renderWithProviders(<DashboardPage />);
    const summary = container.querySelector('.dashboard-summary.grid');

    expect(summary).toBeTruthy();
    expect(container.querySelectorAll('.dashboard-tile').length).toBe(4);
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderWithProviders(<DashboardPage />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
