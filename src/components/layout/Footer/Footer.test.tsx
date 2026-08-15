import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Footer } from './Footer';
import { renderWithProviders } from '../../../test/test-utils';

describe('Footer', () => {
  it('renders the contentinfo landmark and product name', () => {
    renderWithProviders(<Footer productName="HEDCSP" year={2026} />);

    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.getByText('HEDCSP')).toBeInTheDocument();
    expect(screen.getByText(/© 2026/)).toBeInTheDocument();
  });

  it('exposes footer navigation links', () => {
    renderWithProviders(<Footer />);

    expect(screen.getByRole('navigation', { name: 'Footer' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Accessibility' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'System status' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Contact' })).toBeInTheDocument();
  });

  it('renders custom links when provided', () => {
    renderWithProviders(
      <Footer
        links={[
          { id: 'help', label: 'Help Center', href: '#help' },
          { id: 'terms', label: 'Terms', href: '#terms' },
        ]}
      />,
    );

    expect(screen.getByRole('link', { name: 'Help Center' })).toHaveAttribute('href', '#help');
    expect(screen.getByRole('link', { name: 'Terms' })).toHaveAttribute('href', '#terms');
  });

  it('keeps footer links keyboard-focusable', () => {
    renderWithProviders(<Footer />);
    const privacy = screen.getByRole('link', { name: 'Privacy' });
    privacy.focus();
    expect(privacy).toHaveFocus();
  });
});
