import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Navigation } from './Navigation';
import { renderWithProviders } from '../../../test/test-utils';

const items = [
  { id: 'dashboard', label: 'Dashboard', href: '#dashboard' },
  { id: 'devices', label: 'Devices', href: '#devices' },
  { id: 'docs', label: 'Documentation', href: '#docs' },
];

describe('Navigation', () => {
  it('renders a nav landmark with all links', () => {
    renderWithProviders(<Navigation items={items} />);

    expect(screen.getByRole('navigation', { name: 'Primary' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Devices' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Documentation' })).toBeInTheDocument();
  });

  it('marks the active page with aria-current', () => {
    renderWithProviders(<Navigation items={items} activeId="devices" />);

    expect(screen.getByRole('link', { name: 'Devices' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute('aria-current');
  });

  it('supports keyboard focus order across links', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Navigation items={items} />);

    const dashboard = screen.getByRole('link', { name: 'Dashboard' });
    const devices = screen.getByRole('link', { name: 'Devices' });

    dashboard.focus();
    expect(dashboard).toHaveFocus();
    await user.tab();
    expect(devices).toHaveFocus();
  });

  it('calls onNavigate when a link is clicked', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    renderWithProviders(<Navigation items={items} onNavigate={onNavigate} />);

    await user.click(screen.getByRole('link', { name: 'Documentation' }));
    expect(onNavigate).toHaveBeenCalledWith(items[2]);
  });

  it('applies vertical orientation class for responsive layouts', () => {
    const { container } = renderWithProviders(<Navigation items={items} orientation="vertical" />);
    expect(container.querySelector('.navigation--vertical')).toBeTruthy();
  });
});
