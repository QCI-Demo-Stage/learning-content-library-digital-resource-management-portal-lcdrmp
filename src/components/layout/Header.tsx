import { Navigation } from './Navigation';
import { useTheme } from '../../theme';
import './Header.css';

export interface HeaderProps {
  currentPath?: string;
}

export function Header({
  currentPath = '#dashboard',
}: HeaderProps): React.JSX.Element {
  const { themeName, toggleTheme } = useTheme();

  return (
    <header className="site-header" role="banner">
      <div className="container site-header__inner">
        <a className="site-header__brand" href="#dashboard">
          <span className="site-header__mark" aria-hidden="true">
            +
          </span>
          <span className="site-header__brand-text">
            <span className="site-header__name">HEDCSP</span>
            <span className="site-header__tagline">
              Healthcare Equipment Portal
            </span>
          </span>
        </a>

        <div className="site-header__actions">
          <button
            type="button"
            className="site-header__theme-toggle"
            onClick={toggleTheme}
            aria-pressed={themeName === 'dark'}
            aria-label={`Switch to ${themeName === 'light' ? 'dark' : 'light'} theme`}
          >
            {themeName === 'light' ? 'Dark' : 'Light'}
          </button>
          <Navigation currentPath={currentPath} />
        </div>
      </div>
    </header>
  );
}
