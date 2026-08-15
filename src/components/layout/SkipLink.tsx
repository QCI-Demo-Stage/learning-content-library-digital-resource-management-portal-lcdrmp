import './SkipLink.css';

/**
 * Skip link allows keyboard users to bypass repeated chrome and jump to main content.
 */
export function SkipLink() {
  return (
    <a href="#main-content" className="skip-link">
      Skip to main content
    </a>
  );
}
