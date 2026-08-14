import { useId, useState } from 'react';
import type { NavItem } from '@/types/navigation';
import './Navigation.css';

interface NavigationProps {
  items: NavItem[];
  label?: string;
}

/**
 * Primary navigation with semantic nav landmark, keyboard support,
 * and a responsive disclosure menu on smaller viewports.
 */
export function Navigation({ items, label = 'Primary' }: NavigationProps) {
  const menuId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState(items[0]?.id ?? '');

  const closeMenu = () => setIsOpen(false);

  return (
    <nav className="site-nav" aria-label={label}>
      <button
        type="button"
        className="site-nav__toggle"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span className="site-nav__toggle-bars" aria-hidden="true" />
        <span>{isOpen ? 'Close menu' : 'Open menu'}</span>
      </button>

      <ul
        id={menuId}
        className={`site-nav__list${isOpen ? ' is-open' : ''}`}
        role="list"
      >
        {items.map((item) => {
          const isActive = item.id === activeId;

          return (
            <li key={item.id} className="site-nav__item">
              <a
                className={`site-nav__link${isActive ? ' is-active' : ''}`}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                title={item.description}
                onClick={() => {
                  setActiveId(item.id);
                  closeMenu();
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Escape') {
                    closeMenu();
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
