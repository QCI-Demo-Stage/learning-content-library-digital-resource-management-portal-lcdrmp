import { useEffect, useId, useRef } from 'react';
import { trapFocus } from '../../utilities/focusTrap';
import './MobileNavDrawer.css';
import { Navigation } from './Navigation';

interface MobileNavDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  triggerId: string;
}

/**
 * Responsive navigation drawer for mobile and tablet viewports.
 * Supports Escape to close, focus trap, and ARIA dialog semantics.
 */
export function MobileNavDrawer({ isOpen, onClose, triggerId }: MobileNavDrawerProps) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const closeButton = closeButtonRef.current;

    closeButton?.focus();
    document.body.classList.add('nav-drawer-open');

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (panel) {
        trapFocus(event, panel);
      }
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('nav-drawer-open');
      previouslyFocused?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="nav-drawer" role="presentation">
      <button
        type="button"
        className="nav-drawer__backdrop"
        aria-label="Close navigation menu"
        onClick={onClose}
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        className="nav-drawer__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        id="mobile-navigation-drawer"
      >
        <div className="nav-drawer__header">
          <h2 id={titleId} className="nav-drawer__title">
            Menu
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className="nav-drawer__close"
            aria-label="Close menu"
            aria-controls="mobile-navigation-drawer"
            onClick={onClose}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
        <Navigation
          id="mobile-primary-navigation"
          orientation="vertical"
          onNavigate={onClose}
          className="nav-drawer__nav"
        />
        <p className="nav-drawer__hint" id={`${triggerId}-hint`}>
          Use Tab to move between links. Press Escape to close.
        </p>
      </div>
    </div>
  );
}
