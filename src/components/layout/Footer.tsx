import './Footer.css'

export interface FooterProps {
  brandName?: string
  year?: number
}

export function Footer({ brandName = 'HEDCSP', year = new Date().getFullYear() }: FooterProps) {
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__inner container">
        <div className="site-footer__brand">
          <p className="site-footer__name">{brandName}</p>
          <p className="site-footer__tagline">
            Healthcare Equipment Digital Configuration &amp; Support Portal
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          <ul className="site-footer__list">
            <li>
              <a href="#privacy">Privacy</a>
            </li>
            <li>
              <a href="#accessibility">Accessibility</a>
            </li>
            <li>
              <a href="#docs">Help &amp; Docs</a>
            </li>
            <li>
              <a href="#support">Contact Support</a>
            </li>
          </ul>
        </nav>

        <p className="site-footer__legal">
          &copy; {year} {brandName}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
