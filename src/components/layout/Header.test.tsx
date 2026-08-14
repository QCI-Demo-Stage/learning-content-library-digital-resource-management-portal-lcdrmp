import { describe, expect, it } from 'vitest'
import userEvent from '@testing-library/user-event'
import { Header } from '@/components/layout/Header'
import { renderWithProviders, screen, within } from '@/test/test-utils'

describe('Header', () => {
  it('renders the brand and banner landmark', () => {
    renderWithProviders(<Header />)

    const banner = screen.getByRole('banner')
    expect(banner).toBeInTheDocument()
    expect(within(banner).getByRole('link', { name: /hedcsp/i })).toBeInTheDocument()
  })

  it('exposes primary navigation with keyboard-focusable links', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Header />)

    await user.click(screen.getByRole('button', { name: /open navigation menu/i }))

    const nav = screen.getByRole('navigation', { name: 'Primary' })
    expect(nav).toBeInTheDocument()

    const dashboardLink = within(nav).getByRole('link', { name: 'Dashboard' })
    dashboardLink.focus()
    expect(dashboardLink).toHaveFocus()
    expect(dashboardLink).toHaveAttribute('href', '#dashboard')
  })

  it('toggles the mobile navigation menu with aria-expanded', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Header />)

    const menuButton = screen.getByRole('button', { name: /open navigation menu/i })
    expect(menuButton).toHaveAttribute('aria-expanded', 'false')

    await user.click(menuButton)
    expect(menuButton).toHaveAttribute('aria-expanded', 'true')
    expect(menuButton).toHaveAccessibleName(/close navigation menu/i)
  })

  it('toggles theme mode from the header control', async () => {
    const user = userEvent.setup()
    renderWithProviders(<Header />)

    const themeButton = screen.getByRole('button', { name: /switch to dark theme/i })
    expect(themeButton).toHaveAttribute('aria-pressed', 'false')

    await user.click(themeButton)
    expect(screen.getByRole('button', { name: /switch to light theme/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
