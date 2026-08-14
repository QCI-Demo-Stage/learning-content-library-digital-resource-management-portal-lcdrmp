import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen } from '@/test/test-utils';
import { Navigation } from '@/components/layout/Navigation/Navigation';
import type { NavItem } from '@/types/navigation';

const items: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '#dashboard' },
  { id: 'devices', label: 'Devices', href: '#devices' },
  { id: 'docs', label: 'Documentation', href: '#docs' },
];

describe('Navigation', () => {
  it('renders semantic navigation with links', () => {
    renderWithProviders(<Navigation items={items} />);

    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(nav).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'href',
      '#dashboard',
    );
    expect(screen.getByRole('link', { name: 'Devices' })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Documentation' }),
    ).toBeInTheDocument();
  });

  it('marks the first item as the current page by default', () => {
    renderWithProviders(<Navigation items={items} />);

    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveAttribute(
      'aria-current',
      'page',
    );
  });

  it('supports keyboard focus on navigation links', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Navigation items={items} />);

    await user.tab();
    const toggle = screen.getByRole('button', { name: /open menu/i });
    expect(toggle).toHaveFocus();

    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { name: /close menu/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );

    await user.tab();
    expect(screen.getByRole('link', { name: 'Dashboard' })).toHaveFocus();
  });

  it('toggles the mobile disclosure menu', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Navigation items={items} />);

    const toggle = screen.getByRole('button', { name: /open menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveAccessibleName(/close menu/i);
  });
});
