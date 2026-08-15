import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Navigation } from '../Navigation';
import { PRIMARY_NAV_ITEMS } from '../navItems';

describe('Navigation', () => {
  it('renders a primary navigation landmark with expected links', () => {
    render(<Navigation currentPath="#dashboard" />);

    const nav = screen.getByRole('navigation', { name: 'Primary' });
    expect(nav).toBeInTheDocument();

    PRIMARY_NAV_ITEMS.forEach((item) => {
      const link = within(nav).getByRole('link', { name: item.label });
      expect(link).toHaveAttribute('href', item.href);
    });
  });

  it('marks the current page for assistive technology', () => {
    render(<Navigation currentPath="#ota" />);

    expect(screen.getByRole('link', { name: 'OTA Updates' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(screen.getByRole('link', { name: 'Dashboard' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('supports keyboard arrow navigation between links', async () => {
    const user = userEvent.setup();
    render(<Navigation />);

    const dashboard = screen.getByRole('link', { name: 'Dashboard' });
    dashboard.focus();
    expect(dashboard).toHaveFocus();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('link', { name: 'Devices' })).toHaveFocus();

    await user.keyboard('{End}');
    expect(screen.getByRole('link', { name: 'Support' })).toHaveFocus();

    await user.keyboard('{Home}');
    expect(dashboard).toHaveFocus();
  });

  it('toggles the mobile navigation drawer', async () => {
    const user = userEvent.setup();
    render(<Navigation />);

    const toggle = screen.getByRole('button', { name: /open menu/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);

    expect(screen.getByRole('button', { name: /close menu/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(
      screen.getByRole('button', { name: /close navigation menu/i }),
    ).toBeInTheDocument();
  });

  it('closes the mobile drawer with Escape and restores focus', async () => {
    const user = userEvent.setup();
    render(<Navigation />);

    const toggle = screen.getByRole('button', { name: /open menu/i });
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    await user.keyboard('{Escape}');

    expect(screen.getByRole('button', { name: /open menu/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(toggle).toHaveFocus();
  });
});
