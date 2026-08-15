import { screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it } from 'vitest';
import { Dashboard } from './Dashboard';
import { devices } from '@/data/devices';
import { renderWithProviders } from '@/test/test-utils';

describe('Dashboard', () => {
  it('uses a responsive metric grid and landmark headings', () => {
    const { container } = renderWithProviders(<Dashboard devices={devices} />);

    expect(screen.getByRole('heading', { level: 1, name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/fleet status summary/i)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /recent devices/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /priority attention/i })).toBeInTheDocument();
    expect(container.querySelector('.dashboard__metrics.grid')).not.toBeNull();
  });

  it('has no serious accessibility violations', async () => {
    const { container } = renderWithProviders(<Dashboard devices={devices} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
