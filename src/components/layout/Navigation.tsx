import { NavLink } from 'react-router-dom';
import { PRIMARY_NAV_LINKS } from '../../utilities/navLinks';
import './Navigation.css';

interface NavigationProps {
  id?: string;
  className?: string;
  onNavigate?: () => void;
  orientation?: 'horizontal' | 'vertical';
}

/**
 * Primary navigation list shared by the header (desktop) and mobile drawer.
 */
export function Navigation({
  id = 'primary-navigation',
  className = '',
  onNavigate,
  orientation = 'horizontal',
}: NavigationProps) {
  return (
    <nav
      id={id}
      className={`primary-nav primary-nav--${orientation} ${className}`.trim()}
      aria-label="Primary"
    >
      <ul className="primary-nav__list">
        {PRIMARY_NAV_LINKS.map((link) => (
          <li key={link.id} className="primary-nav__item">
            <NavLink
              to={link.path}
              className={({ isActive }) =>
                `primary-nav__link${isActive ? ' primary-nav__link--active' : ''}`
              }
              onClick={onNavigate}
              end={link.path === '/'}
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
