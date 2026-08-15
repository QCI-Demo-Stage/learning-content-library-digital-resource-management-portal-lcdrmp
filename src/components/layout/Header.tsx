import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '@/theme';
import { Navigation } from './Navigation';
import { primaryNavItems } from './navItems';

interface HeaderProps {
  title?: string;
  tagline?: string;
}

export function Header({ title = 'HEDCSP', tagline = 'Healthcare Equipment Portal' }: HeaderProps) {
  const { mode, toggleMode } = useTheme();
  const [navOpen, setNavOpen] = useState(false);
  const brandId = useId();
  const navId = 'primary-navigation';

  return (
    <header className="site-header" role="banner">
      <div className="container site-header__inner">
        <Link className="brand" to="/" aria-labelledby={brandId}>
          <span className="brand__mark" aria-hidden="true">
            HE
          </span>
          <span className="brand__text" id={brandId}>
            <span className="brand__name">{title}</span>
            <span className="brand__tagline">{tagline}</span>
          </span>
        </Link>

        <div className="site-header__nav-region">
          <button
            type="button"
            className="nav-toggle"
            aria-controls={navId}
            aria-expanded={navOpen}
            onClick={() => setNavOpen((open) => !open)}
          >
            Menu
          </button>

          <Navigation
            id={navId}
            items={primaryNavItems}
            open={navOpen}
            onNavigate={() => setNavOpen(false)}
          />

          <div className="header-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleMode}
              aria-pressed={mode === 'dark'}
              aria-label={`Switch to ${mode === 'light' ? 'dark' : 'light'} theme`}
            >
              {mode === 'light' ? 'Dark' : 'Light'} theme
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
