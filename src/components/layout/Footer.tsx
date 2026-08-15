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

        <div className="site-footer__contact">
          <h2 className="site-footer__heading">Contact</h2>
          <ul className="site-footer__contact-list">
            <li>
              <a href="mailto:support@hedcsp.example">support@hedcsp.example</a>
            </li>
            <li>
              <a href="tel:+18005550199">+1 (800) 555-0199</a>
            </li>
            <li>
              <span>Mon–Fri, 08:00–18:00 local time</span>
            </li>
          </ul>
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          <h2 className="site-footer__heading">Legal &amp; help</h2>
          <ul className="site-footer__list">
            <li>
              <a href="#docs">Help &amp; documentation</a>
            </li>
            <li>
              <a href="#support">Contact support</a>
            </li>
            <li>
              <a href="#accessibility">Accessibility statement</a>
            </li>
            <li>
              <a href="#privacy">Privacy policy</a>
            </li>
            <li>
              <a href="#terms">Terms of use</a>
            </li>
          </ul>
        </nav>

        <p className="site-footer__legal">
          &copy; {year} HEDCSP. All rights reserved. For authorized clinical and
          biomedical engineering use.
        </p>
      </div>
    </footer>
  );
}
