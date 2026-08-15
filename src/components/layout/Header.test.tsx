import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Header } from './Header';
import { renderWithProviders } from '@/test/test-utils';

describe('Header', () => {
  it('renders the product brand and banner landmark', () => {
    renderWithProviders(<Header />, { routeEntries: ['/dashboard'] });

    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByText('HEDCSP')).toBeInTheDocument();
    expect(screen.getByText('Healthcare Equipment Portal')).toBeInTheDocument();
  });

  it('exposes an accessible theme toggle', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />, { routeEntries: ['/dashboard'] });

    const toggle = screen.getByRole('button', { name: /switch to dark theme/i });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await user.click(toggle);

    expect(screen.getByRole('button', { name: /switch to light theme/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('supports keyboard activation of the mobile menu control', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />, { routeEntries: ['/dashboard'] });

    const menuButton = screen.getByRole('button', { name: /menu/i });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    menuButton.focus();
    await user.keyboard('{Enter}');

    expect(menuButton).toHaveAttribute('aria-expanded', 'true');
  });
});
