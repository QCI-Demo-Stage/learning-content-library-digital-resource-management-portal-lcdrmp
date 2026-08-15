import './Navigation.css';
import type { NavItem } from '../navItems';

export interface NavigationProps {
  items: NavItem[];
  activeId?: string;
  orientation?: 'horizontal' | 'vertical';
  id?: string;
  onNavigate?: (item: NavItem) => void;
  labelledBy?: string;
}

export function Navigation({
  items,
  activeId,
  orientation = 'horizontal',
  id = 'primary-navigation',
  onNavigate,
  labelledBy,
}: NavigationProps) {
  return (
    <nav
      id={id}
      className={`navigation navigation--${orientation}`}
      aria-label={labelledBy ? undefined : 'Primary'}
      aria-labelledby={labelledBy}
    >
      <ul className="navigation__list" role="list">
        {items.map((item) => {
          const isActive = item.id === activeId;
          return (
            <li key={item.id} className="navigation__item">
              <a
                href={item.href}
                className={`navigation__link${isActive ? ' navigation__link--active' : ''}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={(event) => {
                  if (onNavigate) {
                    event.preventDefault();
                    onNavigate(item);
                  }
                }}
              >
                {item.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
