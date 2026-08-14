import { Navigation } from '@/components/layout/Navigation/Navigation';
import { useTheme } from '@/theme/ThemeProvider';
import { primaryNavItems } from '@/types/navigation';
import './Header.css';

interface HeaderProps {
  brandName?: string;
  brandTagline?: string;
}

/**
 * Site-wide header with brand mark, primary navigation, and theme toggle.
 */
export function Header({
  brandName = 'HEDCSP',
  brandTagline = 'Healthcare Equipment Digital Configuration & Support Portal',
}: HeaderProps) {
  const { mode, toggleMode } = useTheme();
  const nextModeLabel = mode === 'light' ? 'dark' : 'light';

  return (
    <header className="site-header" role="banner">
      <div className="container site-header__inner">
        <div className="site-header__brand">
          <a
            className="site-header__logo"
            href="#home"
            aria-label={`${brandName} home`}
          >
            <span className="site-header__mark" aria-hidden="true">
              +
            </span>
            <span className="site-header__name">{brandName}</span>
          </a>
          <p className="site-header__tagline">{brandTagline}</p>
        </div>

        <Navigation items={primaryNavItems} />

        <div className="site-header__actions">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleMode}
            aria-pressed={mode === 'dark'}
            aria-label={`Switch to ${nextModeLabel} theme`}
          >
            <span className="theme-toggle__label">
              {mode === 'light' ? 'Dark' : 'Light'} mode
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
