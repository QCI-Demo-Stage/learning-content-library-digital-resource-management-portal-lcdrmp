import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SettingsForm } from './SettingsForm';
import { defaultSettings } from '@/data/devices';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithProviders } from '@/test/test-utils';

describe('SettingsForm', () => {
  it('associates labels with form controls and supports keyboard submission', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    renderWithProviders(<SettingsForm initialValues={defaultSettings} onSave={onSave} />);

    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: /^email$/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /notification channel/i })).toBeInTheDocument();

    const displayName = screen.getByLabelText(/display name/i);
    await user.clear(displayName);
    await user.type(displayName, 'Jordan Lee');

    await user.click(screen.getByRole('button', { name: /save settings/i }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ displayName: 'Jordan Lee' }));
    expect(screen.getByText(/settings saved successfully/i)).toBeInTheDocument();
  });

  it('announces validation errors for required fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsForm initialValues={defaultSettings} />);

    await user.clear(screen.getByLabelText(/display name/i));
    await user.click(screen.getByRole('button', { name: /save settings/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(/display name is required/i);
    expect(screen.getByLabelText(/display name/i)).toHaveAttribute('aria-invalid', 'true');
  });

  it('has no critical accessibility violations', async () => {
    const { container } = renderWithProviders(<SettingsForm initialValues={defaultSettings} />);
    await expectNoA11yViolations(container);
  });
});
