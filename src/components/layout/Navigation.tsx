import { useEffect, useId, useRef, useState } from 'react';
import { PRIMARY_NAV_ITEMS, type NavItem } from './navItems';
import './Navigation.css';

export interface NavigationProps {
  items?: readonly NavItem[];
  currentPath?: string;
  id?: string;
}

export function Navigation({
  items = PRIMARY_NAV_ITEMS,
  currentPath = '#dashboard',
  id,
}: NavigationProps): React.JSX.Element {
  const generatedId = useId();
  const navId = id ?? `primary-navigation-${generatedId}`;
  const listId = `${navId}-list`;
  const [mobileOpen, setMobileOpen] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeMobileMenu = (): void => {
    setMobileOpen(false);
  };

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const handleDocumentKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMobileMenu();
        toggleRef.current?.focus();
      }
    };

    document.addEventListener('keydown', handleDocumentKeyDown);
    document.body.style.overflow = 'hidden';

    const firstLink =
      listRef.current?.querySelector<HTMLAnchorElement>('a[href]');
    firstLink?.focus();

    return () => {
      document.removeEventListener('keydown', handleDocumentKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent): void => {
      const links = Array.from(
        list.querySelectorAll<HTMLAnchorElement>('a[href]'),
      );
      if (links.length === 0) {
        return;
      }

      const currentIndex = links.findIndex(
        (link) => link === document.activeElement,
      );
      if (currentIndex < 0) {
        return;
      }

      let nextIndex = currentIndex;
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        nextIndex = (currentIndex + 1) % links.length;
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        nextIndex = (currentIndex - 1 + links.length) % links.length;
      } else if (event.key === 'Home') {
        event.preventDefault();
        nextIndex = 0;
      } else if (event.key === 'End') {
        event.preventDefault();
        nextIndex = links.length - 1;
      } else {
        return;
      }

      links[nextIndex]?.focus();
    };

    list.addEventListener('keydown', handleKeyDown);
    return () => {
      list.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <nav
      id={navId}
      className="navigation"
      aria-label="Primary"
      data-open={mobileOpen ? 'true' : 'false'}
    >
      <button
        ref={toggleRef}
        type="button"
        className="navigation__toggle"
        aria-expanded={mobileOpen}
        aria-controls={listId}
        onClick={() => setMobileOpen((open) => !open)}
      >
        <span className="sr-only">
          {mobileOpen ? 'Close menu' : 'Open menu'}
        </span>
        <span className="navigation__toggle-bars" aria-hidden="true" />
      </button>

      {mobileOpen ? (
        <button
          type="button"
          className="navigation__backdrop"
          aria-label="Close navigation menu"
          tabIndex={-1}
          onClick={closeMobileMenu}
        />
      ) : null}

      <div className="navigation__drawer">
        <ul id={listId} className="navigation__list" ref={listRef}>
          {items.map((item) => {
            const isCurrent = currentPath === item.href;
            return (
              <li key={item.id} className="navigation__item">
                <a
                  className="navigation__link"
                  href={item.href}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={closeMobileMenu}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
