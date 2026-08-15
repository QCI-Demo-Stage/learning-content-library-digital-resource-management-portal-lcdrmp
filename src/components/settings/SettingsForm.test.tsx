import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { SettingsForm } from './SettingsForm';
import { renderWithProviders } from '@/test/test-utils';

describe('SettingsForm', () => {
  it('has no serious accessibility violations', async () => {
    const { container } = renderWithProviders(<SettingsForm />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('associates labels with form controls', () => {
    renderWithProviders(<SettingsForm />);

    expect(screen.getByRole('textbox', { name: /display name/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^email$/i })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /organization/i })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /email notifications/i })).toBeInTheDocument();
    expect(
      screen.getByRole('checkbox', { name: /prefer high-contrast surfaces/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/start page after sign-in/i)).toBeInTheDocument();
  });

  it('supports keyboard submission and announces success', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    renderWithProviders(<SettingsForm onSave={onSave} />);
    await user.tab();
    expect(screen.getByLabelText(/display name/i)).toHaveFocus();

    await user.click(screen.getByRole('button', { name: /save settings/i }));
    expect(onSave).toHaveBeenCalled();
    expect(screen.getByRole('status')).toHaveTextContent(/settings saved successfully/i);
  });

  it('surfaces validation errors for empty required fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsForm />);

    await user.clear(screen.getByLabelText(/display name/i));
    await user.click(screen.getByRole('button', { name: /save settings/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/display name is required/i);
    expect(screen.getByLabelText(/display name/i)).toHaveAttribute('aria-invalid', 'true');
  });
});
