import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Navigation } from './Navigation';
import { primaryNavItems } from './navItems';
import { renderWithProviders } from '@/test/test-utils';

describe('Navigation', () => {
  it('renders a primary navigation landmark with links', () => {
    renderWithProviders(<Navigation items={primaryNavItems} />, {
      routeEntries: ['/dashboard'],
    });

    expect(screen.getByRole('navigation', { name: /primary/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /dashboard/i })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: /settings/i })).toBeInTheDocument();
  });

  it('supports arrow-key movement between navigation links', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Navigation items={primaryNavItems} />, {
      routeEntries: ['/dashboard'],
    });

    const dashboard = screen.getByRole('link', { name: /dashboard/i });
    const devices = screen.getByRole('link', { name: /devices/i });

    dashboard.focus();
    expect(dashboard).toHaveFocus();

    await user.keyboard('{ArrowDown}');
    expect(devices).toHaveFocus();

    await user.keyboard('{Home}');
    expect(dashboard).toHaveFocus();
  });

  it('can be collapsed for mobile layouts via data-open', () => {
    const { container } = renderWithProviders(<Navigation items={primaryNavItems} open={false} />, {
      routeEntries: ['/dashboard'],
    });
    const nav = container.querySelector('.site-nav');

    expect(nav).toHaveAttribute('data-open', 'false');
  });
});
