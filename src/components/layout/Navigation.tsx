import type { KeyboardEvent } from 'react';
import { NavLink } from 'react-router-dom';
import type { NavItem } from './navItems';

interface NavigationProps {
  items: NavItem[];
  id?: string;
  labelledBy?: string;
  open?: boolean;
  onNavigate?: () => void;
}

export function Navigation({
  items,
  id = 'primary-navigation',
  labelledBy,
  open = true,
  onNavigate,
}: NavigationProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const links = Array.from(event.currentTarget.querySelectorAll<HTMLAnchorElement>('a[href]'));
    if (links.length === 0) {
      return;
    }

    const currentIndex = links.findIndex((link) => link === document.activeElement);
    if (currentIndex < 0) {
      return;
    }

    let nextIndex = currentIndex;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        nextIndex = (currentIndex + 1) % links.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        nextIndex = (currentIndex - 1 + links.length) % links.length;
        break;
      case 'Home':
        event.preventDefault();
        nextIndex = 0;
        break;
      case 'End':
        event.preventDefault();
        nextIndex = links.length - 1;
        break;
      default:
        return;
    }

    links[nextIndex]?.focus();
  };

  return (
    <nav
      id={id}
      className="site-nav"
      aria-label={labelledBy ? undefined : 'Primary'}
      aria-labelledby={labelledBy}
      data-open={open ? 'true' : 'false'}
    >
      <ul className="site-nav__list" role="list" onKeyDown={handleKeyDown}>
        {items.map((item) => (
          <li key={item.id}>
            <NavLink
              className={({ isActive }) =>
                isActive ? 'site-nav__link site-nav__link--active' : 'site-nav__link'
              }
              to={item.href}
              end={item.href === '/dashboard'}
              onClick={onNavigate}
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
