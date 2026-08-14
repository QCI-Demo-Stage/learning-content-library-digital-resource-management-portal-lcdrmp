import userEvent from '@testing-library/user-event';
import { renderWithProviders, screen } from '@/test/test-utils';
import { Header } from '@/components/layout/Header/Header';

describe('Header', () => {
  it('renders the brand name as a primary landmark', () => {
    renderWithProviders(<Header />);

    const banner = screen.getByRole('banner');
    expect(banner).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /hedcsp home/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('HEDCSP')).toBeInTheDocument();
  });

  it('exposes an accessible theme toggle', async () => {
    const user = userEvent.setup();
    renderWithProviders(<Header />);

    const toggle = screen.getByRole('button', {
      name: /switch to dark theme/i,
    });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await user.click(toggle);

    expect(
      screen.getByRole('button', { name: /switch to light theme/i }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('includes primary navigation within the header', () => {
    renderWithProviders(<Header />);

    expect(
      screen.getByRole('navigation', { name: 'Primary' }),
    ).toBeInTheDocument();
  });
});
