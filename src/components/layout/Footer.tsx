import { Link } from 'react-router-dom';
import { CONTACT_INFO, FOOTER_LEGAL_LINKS } from '../../utilities/navLinks';
import './Footer.css';

/**
 * Site footer with contact details and legal information links.
 */
export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__inner">
        <div className="site-footer__brand">
          <p className="site-footer__name">HEDCSP</p>
          <p className="site-footer__desc">
            Healthcare Equipment Digital Configuration &amp; Support Portal — configure devices,
            manage OTA firmware updates, and access documentation.
          </p>
        </div>

        <div className="site-footer__contact">
          <h2 className="site-footer__heading">Contact</h2>
          <ul className="site-footer__list">
            <li>
              <a href={`mailto:${CONTACT_INFO.email}`}>{CONTACT_INFO.email}</a>
            </li>
            <li>
              <a href={`tel:${CONTACT_INFO.phone.replace(/[^\d+]/g, '')}`}>{CONTACT_INFO.phone}</a>
            </li>
            <li>{CONTACT_INFO.address}</li>
          </ul>
        </div>

        <div className="site-footer__legal">
          <h2 className="site-footer__heading">Legal</h2>
          <ul className="site-footer__list">
            {FOOTER_LEGAL_LINKS.map((link) => (
              <li key={link.id}>
                <Link to={link.path}>{link.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="site-footer__bar">
        <p className="site-footer__copyright">
          © {year} HEDCSP. All rights reserved. Built for accessible healthcare operations.
        </p>
      </div>
    </footer>
  );
}
