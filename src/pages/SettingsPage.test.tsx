import { axe } from 'jest-axe';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { SettingsPage } from './SettingsPage';
import { renderWithProviders, screen } from '@/test/test-utils';

describe('SettingsPage', () => {
  it('labels form controls and fieldsets', () => {
    renderWithProviders(<SettingsPage />);

    expect(screen.getByRole('heading', { level: 1, name: /portal settings/i })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: /profile/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/work email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/interface density/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email me when firmware updates are ready/i)).toBeInTheDocument();
  });

  it('supports keyboard navigation through settings controls', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsPage />);

    const displayName = screen.getByLabelText(/display name/i);
    displayName.focus();
    expect(displayName).toHaveFocus();

    await user.keyboard('{Tab}');
    expect(screen.getByLabelText(/work email/i)).toHaveFocus();
  });

  it('announces save confirmation via a live region', async () => {
    const user = userEvent.setup();
    renderWithProviders(<SettingsPage />);

    await user.click(screen.getByRole('button', { name: /save settings/i }));
    expect(screen.getByRole('status')).toHaveTextContent(/settings saved/i);
  });

  it('has no detectable accessibility violations', async () => {
    const { container } = renderWithProviders(<SettingsPage />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
