import { useId, useState, type KeyboardEvent } from 'react'
import { useTheme } from '@/theme'
import { Navigation } from './Navigation'
import './Header.css'

export interface HeaderProps {
  brandName?: string
  brandHref?: string
}

export function Header({ brandName = 'HEDCSP', brandHref = '#top' }: HeaderProps) {
  const menuId = useId()
  const [menuOpen, setMenuOpen] = useState(false)
  const { mode, toggleMode } = useTheme()

  const closeMenu = () => setMenuOpen(false)

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape') {
      setMenuOpen(false)
    }
  }

  return (
    <header className="site-header" role="banner">
      <div className="site-header__inner container">
        <a className="site-header__brand" href={brandHref}>
          <span className="site-header__mark" aria-hidden="true" />
          <span className="site-header__name">{brandName}</span>
        </a>

        <div className="site-header__actions">
          <button
            type="button"
            className="site-header__theme"
            onClick={toggleMode}
            aria-pressed={mode === 'dark'}
            aria-label={mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {mode === 'dark' ? 'Light' : 'Dark'}
          </button>

          <button
            type="button"
            className="site-header__menu-toggle"
            aria-controls={menuId}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((open) => !open)}
            onKeyDown={handleMenuKeyDown}
          >
            <span className="site-header__menu-icon" aria-hidden="true" />
            Menu
          </button>
        </div>

        <div id={menuId} className={`site-header__nav-panel${menuOpen ? ' is-open' : ''}`}>
          <Navigation onNavigate={closeMenu} />
        </div>
      </div>
    </header>
  )
}
