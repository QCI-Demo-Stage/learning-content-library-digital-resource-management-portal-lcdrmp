import './Footer.css';

export function Footer(): React.JSX.Element {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__name">HEDCSP</p>
          <p className="site-footer__desc">
            Healthcare Equipment Digital Configuration &amp; Support Portal
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          <ul className="site-footer__list">
            <li>
              <a href="#docs">Help &amp; documentation</a>
            </li>
            <li>
              <a href="#support">Contact support</a>
            </li>
            <li>
              <a href="#accessibility">Accessibility</a>
            </li>
            <li>
              <a href="#privacy">Privacy</a>
            </li>
          </ul>
        </nav>

        <p className="site-footer__legal">
          &copy; {year} HEDCSP. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
