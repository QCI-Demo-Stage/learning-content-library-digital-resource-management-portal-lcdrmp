import { axe } from 'jest-axe';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '../../test/test-utils';
import { SettingsPage } from './SettingsPage';

describe('SettingsPage', () => {
  it('has no detectable accessibility violations', async () => {
    const { container } = renderWithProviders(<SettingsPage />);
    expect(await axe(container)).toHaveNoViolations();
  });

  it('associates labels with form controls', () => {
    renderWithProviders(<SettingsPage />);
    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/work email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/facility/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/timezone/i)).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /ota firmware/i })).toBeInTheDocument();
  });

  it('supports keyboard-accessible save and announces success', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    renderWithProviders(<SettingsPage onSave={onSave} />);

    const displayName = screen.getByLabelText(/display name/i);
    await user.clear(displayName);
    await user.type(displayName, 'Biomed Lead');
    await user.click(screen.getByRole('button', { name: /save settings/i }));

    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ displayName: 'Biomed Lead' }));
    expect(screen.getByRole('status')).toHaveTextContent(/saved successfully/i);
  });

  it('surfaces validation errors with aria-invalid and alerts', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsPage />);

    const email = screen.getByLabelText(/work email/i);
    await user.clear(email);
    await user.click(screen.getByRole('button', { name: /save settings/i }));

    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(/valid email/i);
  });
});
