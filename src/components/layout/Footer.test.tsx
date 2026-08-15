import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Footer } from './Footer';
import { renderWithProviders } from '@/test/test-utils';

describe('Footer', () => {
  it('renders contentinfo landmark and product attribution', () => {
    renderWithProviders(<Footer />);

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText(/HEDCSP/i)).toBeInTheDocument();
    expect(
      screen.getByText(/Healthcare Equipment Digital Configuration & Support Portal/i),
    ).toBeInTheDocument();
  });

  it('provides accessible footer navigation links', () => {
    renderWithProviders(<Footer />);

    const footerNav = screen.getByRole('navigation', { name: /footer/i });
    expect(footerNav).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /privacy/i })).toHaveAttribute('href', '/#privacy');
    expect(screen.getByRole('link', { name: /accessibility/i })).toHaveAttribute(
      'href',
      '/#accessibility',
    );
    expect(screen.getByRole('link', { name: /system status/i })).toHaveAttribute(
      'href',
      '/#status',
    );
    expect(screen.getByRole('link', { name: /contact/i })).toHaveAttribute('href', '/#contact');
  });
});
