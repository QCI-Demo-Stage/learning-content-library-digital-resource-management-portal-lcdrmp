import { Link } from 'react-router-dom'
import { CONTACT, LEGAL_LINKS } from '../../utilities/navigation'

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__inner">
        <div>
          <p className="site-footer__brand-name">HEDCSP</p>
          <p>
            Healthcare Equipment Digital Configuration &amp; Support Portal — secure
            configuration, OTA firmware updates, and clinical support documentation.
          </p>
        </div>

        <div>
          <h2 className="site-footer__heading">Contact</h2>
          <ul className="site-footer__list">
            <li>
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
            </li>
            <li>
              <a href={`tel:${CONTACT.phone.replace(/[^\d+]/g, '')}`}>{CONTACT.phone}</a>
            </li>
            <li>{CONTACT.hours}</li>
          </ul>
        </div>

        <div>
          <h2 className="site-footer__heading">Legal</h2>
          <ul className="site-footer__list">
            {LEGAL_LINKS.map((item) => (
              <li key={item.path}>
                <Link to={item.path}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <p className="site-footer__meta">
          © {year} HEDCSP. All rights reserved. Built for clinical equipment teams.
        </p>
      </div>
    </footer>
  )
}
