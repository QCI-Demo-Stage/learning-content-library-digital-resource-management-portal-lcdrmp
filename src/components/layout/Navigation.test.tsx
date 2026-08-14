import { describe, expect, it, vi } from 'vitest'
import userEvent from '@testing-library/user-event'
import { Navigation } from '@/components/layout/Navigation'
import { PRIMARY_NAV_ITEMS } from '@/components/layout/navItems'
import { renderWithProviders, screen, within } from '@/test/test-utils'

describe('Navigation', () => {
  it('renders all primary navigation items', () => {
    renderWithProviders(<Navigation />)

    const nav = screen.getByRole('navigation', { name: 'Primary' })
    for (const item of PRIMARY_NAV_ITEMS) {
      const link = within(nav).getByRole('link', { name: item.label })
      expect(link).toHaveAttribute('href', item.href)
    }
  })

  it('supports keyboard activation of links', async () => {
    const user = userEvent.setup()
    const onNavigate = vi.fn()
    renderWithProviders(<Navigation onNavigate={onNavigate} />)

    const devicesLink = screen.getByRole('link', { name: 'Devices' })
    devicesLink.focus()
    expect(devicesLink).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(onNavigate).toHaveBeenCalledTimes(1)
  })

  it('uses a semantic list structure for responsive layouts', () => {
    const { container } = renderWithProviders(<Navigation />)

    expect(container.querySelector('.site-nav__list')).toBeInTheDocument()
    expect(container.querySelectorAll('.site-nav__item')).toHaveLength(PRIMARY_NAV_ITEMS.length)
  })
})
