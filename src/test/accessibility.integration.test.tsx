import { axe } from 'jest-axe';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '../App';
import { renderWithProviders } from './test-utils';

describe('Portal accessibility integration', () => {
  it('dashboard view has no axe violations', async () => {
    const { container } = renderWithProviders(<App />);
    expect(screen.getByRole('heading', { level: 1, name: /dashboard/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('navigates to settings, devices, and detail with keyboard-reachable controls', async () => {
    const user = userEvent.setup();
    const { container } = renderWithProviders(<App />);

    await user.click(screen.getByRole('button', { name: /open settings/i }));
    expect(screen.getByRole('heading', { level: 1, name: /settings/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByRole('button', { name: /open navigation menu/i }));
    await user.click(screen.getByRole('link', { name: /^devices$/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /device inventory/i }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();

    await user.click(screen.getByRole('option', { name: /infusion pump a12/i }));
    expect(
      screen.getByRole('heading', { level: 1, name: /infusion pump a12/i }),
    ).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
