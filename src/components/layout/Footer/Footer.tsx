import './Footer.css';

interface FooterProps {
  year?: number;
}

/**
 * Site footer with secondary links and copyright notice.
 */
export function Footer({ year = new Date().getFullYear() }: FooterProps) {
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__title">HEDCSP</p>
          <p className="site-footer__copy">
            © {year} Healthcare Equipment Digital Configuration &amp; Support
            Portal. All rights reserved.
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          <ul className="site-footer__list" role="list">
            <li>
              <a href="#privacy">Privacy</a>
            </li>
            <li>
              <a href="#accessibility">Accessibility</a>
            </li>
            <li>
              <a href="#terms">Terms</a>
            </li>
            <li>
              <a href="#contact">Contact</a>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
