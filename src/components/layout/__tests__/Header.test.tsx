import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Header } from '../Header';
import { ThemeProvider } from '../../../theme';

function renderHeader(currentPath = '#dashboard'): ReturnType<typeof render> {
  return render(
    <ThemeProvider initialTheme="light">
      <Header currentPath={currentPath} />
    </ThemeProvider>,
  );
}

describe('Header', () => {
  it('renders the HEDCSP brand as a banner landmark', () => {
    renderHeader();

    const banner = screen.getByRole('banner');
    expect(banner).toBeInTheDocument();
    expect(
      within(banner).getByRole('link', { name: /HEDCSP/i }),
    ).toBeInTheDocument();
    expect(
      within(banner).getByText(/Healthcare Equipment Portal/i),
    ).toBeInTheDocument();
  });

  it('includes primary navigation within the header', () => {
    renderHeader();

    expect(
      screen.getByRole('navigation', { name: 'Primary' }),
    ).toBeInTheDocument();
  });

  it('toggles theme with an accessible control', async () => {
    const user = userEvent.setup();
    renderHeader();

    const toggle = screen.getByRole('button', {
      name: /switch to dark theme/i,
    });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');

    await user.click(toggle);

    expect(
      screen.getByRole('button', { name: /switch to light theme/i }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
