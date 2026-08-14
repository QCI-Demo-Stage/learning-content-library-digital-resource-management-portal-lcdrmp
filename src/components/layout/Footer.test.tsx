import { describe, expect, it } from 'vitest'
import { Footer } from '@/components/layout/Footer'
import { renderWithProviders, screen, within } from '@/test/test-utils'

describe('Footer', () => {
  it('renders contentinfo landmark with brand and copyright', () => {
    renderWithProviders(<Footer year={2026} />)

    const footer = screen.getByRole('contentinfo')
    expect(footer).toBeInTheDocument()
    expect(within(footer).getByText('HEDCSP')).toBeInTheDocument()
    expect(within(footer).getByText(/© 2026 HEDCSP/i)).toBeInTheDocument()
  })

  it('provides accessible footer navigation links', () => {
    renderWithProviders(<Footer />)

    const footerNav = screen.getByRole('navigation', { name: 'Footer' })
    expect(within(footerNav).getByRole('link', { name: 'Privacy' })).toHaveAttribute(
      'href',
      '#privacy',
    )
    expect(within(footerNav).getByRole('link', { name: 'Accessibility' })).toBeInTheDocument()
    expect(within(footerNav).getByRole('link', { name: /help & docs/i })).toBeInTheDocument()
    expect(within(footerNav).getByRole('link', { name: /contact support/i })).toBeInTheDocument()
  })
})
