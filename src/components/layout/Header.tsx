import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import './Header.css';
import { MobileNavDrawer } from './MobileNavDrawer';
import { Navigation } from './Navigation';

/**
 * Site header with brand mark, desktop navigation, and mobile menu control.
 */
export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuButtonId = useId();

  const openMenu = () => setIsMenuOpen(true);
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <header className="site-header" role="banner">
      <div className="site-header__inner">
        <Link to="/" className="site-header__brand" aria-label="HEDCSP home">
          <span className="site-header__logo" aria-hidden="true">
            <svg viewBox="0 0 40 40" width="40" height="40" focusable="false">
              <rect width="40" height="40" rx="8" fill="currentColor" />
              <path
                d="M10 26V14h4.2l3.1 7.4L20.4 14H24.6v12h-3.2v-7.1L18.1 26h-2.6l-3.3-7.1V26H10zm16.2 0v-3.4h3.6V14H33v12h-6.8z"
                fill="#F4FBFA"
              />
            </svg>
          </span>
          <span className="site-header__brand-text">
            <span className="site-header__brand-name">HEDCSP</span>
            <span className="site-header__brand-tagline">
              Equipment Configuration &amp; Support
            </span>
          </span>
        </Link>

        <Navigation className="site-header__nav" />

        <button
          id={menuButtonId}
          type="button"
          className="site-header__menu-toggle"
          aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation-drawer"
          onClick={isMenuOpen ? closeMenu : openMenu}
        >
          <span className="site-header__menu-icon" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </div>

      <MobileNavDrawer isOpen={isMenuOpen} onClose={closeMenu} triggerId={menuButtonId} />
    </header>
  );
}
