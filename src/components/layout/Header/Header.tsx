import { useId, useState, type KeyboardEvent } from 'react';
import { useTheme } from '../../../theme';
import { DEFAULT_NAV_ITEMS, type NavItem } from '../navItems';
import { Navigation } from '../Navigation';
import './Header.css';

export interface HeaderProps {
  brandName?: string;
  tagline?: string;
  navItems?: NavItem[];
  activeNavId?: string;
  onNavigate?: (item: NavItem) => void;
}

export function Header({
  brandName = 'HEDCSP',
  tagline = 'Healthcare Equipment Portal',
  navItems = DEFAULT_NAV_ITEMS,
  activeNavId,
  onNavigate,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const { colorScheme, toggleColorScheme } = useTheme();

  const closeMenu = () => setMenuOpen(false);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape') {
      setMenuOpen(false);
    }
  };

  const handleNavigate = (item: NavItem) => {
    closeMenu();
    onNavigate?.(item);
  };

  return (
    <header className="site-header" role="banner">
      <div className="site-header__inner container">
        <a className="site-header__brand" href="#main-content">
          <span className="site-header__brand-mark" aria-hidden="true">
            H
          </span>
          <span className="site-header__brand-text">
            <span className="site-header__brand-name">{brandName}</span>
            <span className="site-header__brand-tagline">{tagline}</span>
          </span>
        </a>

        <div className="site-header__actions">
          <button
            type="button"
            className="site-header__theme-toggle"
            onClick={toggleColorScheme}
            aria-label={`Switch to ${colorScheme === 'light' ? 'dark' : 'light'} theme`}
          >
            {colorScheme === 'light' ? 'Dark' : 'Light'}
          </button>

          <button
            type="button"
            className="site-header__menu-toggle hide-desktop"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((open) => !open)}
            onKeyDown={handleMenuKeyDown}
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
          </button>
        </div>

        <div
          id={menuId}
          className={`site-header__nav-panel${menuOpen ? ' site-header__nav-panel--open' : ''}`}
        >
          <Navigation
            items={navItems}
            {...(activeNavId !== undefined ? { activeId: activeNavId } : {})}
            onNavigate={handleNavigate}
            orientation="horizontal"
          />
        </div>
      </div>
    </header>
  );
}
