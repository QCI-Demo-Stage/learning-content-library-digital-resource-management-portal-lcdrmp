import { renderWithProviders, screen } from '@/test/test-utils';
import { Footer } from '@/components/layout/Footer/Footer';

describe('Footer', () => {
  it('renders a contentinfo landmark with brand and copyright', () => {
    renderWithProviders(<Footer year={2026} />);

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText('HEDCSP')).toBeInTheDocument();
    expect(
      screen.getByText(/© 2026 Healthcare Equipment Digital Configuration/i),
    ).toBeInTheDocument();
  });

  it('provides keyboard-accessible footer links', () => {
    renderWithProviders(<Footer />);

    const footerNav = screen.getByRole('navigation', { name: 'Footer' });
    expect(footerNav).toBeInTheDocument();

    expect(screen.getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '#privacy',
    );
    expect(
      screen.getByRole('link', { name: 'Accessibility' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Terms' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact' })).toBeInTheDocument();
  });
});
