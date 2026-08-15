import { useEffect, useId } from 'react'
import { Link } from 'react-router-dom'
import { Navigation } from './Navigation'
import { BrandMark } from '../ui/BrandMark'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import { useBodyScrollLock } from '../../hooks/useBodyScrollLock'

interface HeaderProps {
  menuOpen: boolean
  onMenuOpenChange: (open: boolean) => void
}

export function Header({ menuOpen, onMenuOpenChange }: HeaderProps) {
  const drawerTitleId = useId()
  const drawerRef = useFocusTrap(menuOpen)
  useBodyScrollLock(menuOpen)

  useEffect(() => {
    if (!menuOpen) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onMenuOpenChange(false)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [menuOpen, onMenuOpenChange])

  return (
    <header className="site-header" role="banner">
      <div className="site-header__inner">
        <Link to="/" className="site-header__brand" aria-label="HEDCSP home">
          <BrandMark className="site-header__logo" />
          <span className="site-header__wordmark">
            <span className="site-header__name">HEDCSP</span>
            <span className="site-header__tagline">
              Healthcare Equipment Digital Configuration &amp; Support
            </span>
          </span>
        </Link>

        <Navigation className="site-header__nav" />

        <button
          type="button"
          className="site-header__menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-haspopup="dialog"
          onClick={() => onMenuOpenChange(true)}
        >
          <span className="sr-only">Open navigation menu</span>
          <span className="site-header__menu-icon" aria-hidden="true" />
        </button>
      </div>

      {menuOpen ? (
        <button
          type="button"
          className="nav-drawer-backdrop"
          aria-label="Close navigation menu"
          onClick={() => onMenuOpenChange(false)}
        />
      ) : null}

      <aside
        ref={drawerRef}
        id="mobile-nav-drawer"
        className="nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={drawerTitleId}
        data-open={menuOpen}
        hidden={!menuOpen}
      >
        <div className="nav-drawer__header">
          <h2 id={drawerTitleId} className="nav-drawer__title">
            Menu
          </h2>
          <button
            type="button"
            className="nav-drawer__close"
            aria-label="Close navigation menu"
            onClick={() => onMenuOpenChange(false)}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <Navigation
          listClassName="nav-drawer__list"
          onNavigate={() => onMenuOpenChange(false)}
        />
      </aside>
    </header>
  )
}
