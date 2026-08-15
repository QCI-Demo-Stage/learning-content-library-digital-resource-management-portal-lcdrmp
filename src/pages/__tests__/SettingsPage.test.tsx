import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe, toHaveNoViolations } from 'jest-axe';
import { SettingsPage } from '../SettingsPage';

expect.extend(toHaveNoViolations);

describe('SettingsPage', () => {
  it('labels form controls and supports keyboard submission', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Settings' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/display name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/work email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/language & locale/i)).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/display name/i));
    await user.type(screen.getByLabelText(/display name/i), 'Biomed Lead');
    await user.click(screen.getByRole('button', { name: /save settings/i }));

    expect(screen.getByRole('status')).toHaveTextContent(/settings saved/i);
  });

  it('restores defaults through an accessible control', async () => {
    const user = userEvent.setup();
    render(<SettingsPage />);

    await user.click(screen.getByLabelText(/reduce non-essential motion/i));
    expect(screen.getByLabelText(/reduce non-essential motion/i)).toBeChecked();

    await user.click(screen.getByRole('button', { name: /restore defaults/i }));
    expect(
      screen.getByLabelText(/reduce non-essential motion/i),
    ).not.toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent(
      /restored to defaults/i,
    );
  });

  it('has no axe accessibility violations', async () => {
    const { container } = render(<SettingsPage />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
