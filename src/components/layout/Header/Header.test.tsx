import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Header } from './Header';
import { renderWithProviders } from '../../../test/test-utils';

async function openMobileNav(user: ReturnType<typeof userEvent.setup>) {
  const menuToggle = screen.getByRole('button', {
    name: /open navigation menu/i,
    hidden: true,
  });
  await user.click(menuToggle);
}

describe('Header', () => {
  it('renders the brand name and banner landmark', () => {
    renderWithProviders(<Header brandName="HEDCSP" />);

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText('HEDCSP')).toBeInTheDocument();
    expect(screen.getByText('Healthcare Equipment Portal')).toBeInTheDocument();
  });

  it('exposes primary navigation links for keyboard users', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);
    await openMobileNav(user);

    const dashboardLink = screen.getByRole('link', { name: 'Dashboard' });
    dashboardLink.focus();
    expect(dashboardLink).toHaveFocus();

    await user.tab();
    expect(document.activeElement).not.toBe(dashboardLink);
  });

  it('invokes onNavigate when a nav link is activated', async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    renderWithProviders(<Header onNavigate={onNavigate} />);
    await openMobileNav(user);

    await user.click(screen.getByRole('link', { name: 'Devices' }));
    expect(onNavigate).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'devices', label: 'Devices' }),
    );
  });

  it('toggles the mobile navigation menu with an accessible control', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    const menuToggle = screen.getByRole('button', {
      name: /open navigation menu/i,
      hidden: true,
    });
    expect(menuToggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuToggle);
    expect(menuToggle).toHaveAttribute('aria-expanded', 'true');
    expect(menuToggle).toHaveAccessibleName(/close navigation menu/i);
  });

  it('supports theme switching for contrast preferences', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    const themeToggle = screen.getByRole('button', { name: /switch to dark theme/i });
    await user.click(themeToggle);
    expect(screen.getByRole('button', { name: /switch to light theme/i })).toBeInTheDocument();
  });
});
