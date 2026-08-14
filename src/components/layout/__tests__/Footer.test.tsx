import { render, screen, within } from '@testing-library/react';
import { Footer } from '../Footer';

describe('Footer', () => {
  it('renders contentinfo landmark with brand and copyright', () => {
    render(<Footer />);

    const footer = screen.getByRole('contentinfo');
    expect(footer).toBeInTheDocument();
    expect(within(footer).getByText('HEDCSP')).toBeInTheDocument();
    expect(
      within(footer).getByText(/Healthcare Equipment Digital Configuration/i),
    ).toBeInTheDocument();
    expect(
      within(footer).getByText(new RegExp(`${new Date().getFullYear()}`)),
    ).toBeInTheDocument();
  });

  it('exposes footer navigation links for keyboard users', () => {
    render(<Footer />);

    const footerNav = screen.getByRole('navigation', { name: 'Footer' });
    const links = within(footerNav).getAllByRole('link');

    expect(links.length).toBeGreaterThanOrEqual(3);
    links.forEach((link) => {
      expect(link).toHaveAttribute('href');
    });
  });
});
