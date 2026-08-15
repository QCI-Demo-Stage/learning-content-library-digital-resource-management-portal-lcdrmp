import { axe } from 'jest-axe';
import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEVICES } from '../../../data/devices';
import { renderWithProviders } from '../../../test/test-utils';
import { Dashboard } from './Dashboard';

describe('Dashboard', () => {
  it('has no detectable accessibility violations', async () => {
    const { container } = renderWithProviders(<Dashboard devices={DEVICES} />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders a responsive metric grid with keyboard-reachable actions', () => {
    renderWithProviders(<Dashboard devices={DEVICES} />);
    expect(screen.getByRole('heading', { level: 1, name: /dashboard/i })).toBeInTheDocument();
    const metrics = screen.getByRole('list', { name: /key metrics/i });
    expect(metrics).toHaveClass('grid--4');
    expect(within(metrics).getAllByRole('listitem')).toHaveLength(4);
  });

  it('supports keyboard navigation to device detail actions', async () => {
    const user = userEvent.setup();
    const onOpenDevice = vi.fn();
    renderWithProviders(<Dashboard devices={DEVICES} onOpenDevice={onOpenDevice} />);

    const firstAttention = screen.getByRole('button', {
      name: /open patient monitor b07/i,
    });
    firstAttention.focus();
    await user.keyboard('{Enter}');
    expect(onOpenDevice).toHaveBeenCalledWith('dev-1002');
  });
});
