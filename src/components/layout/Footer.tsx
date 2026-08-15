import { Link } from 'react-router-dom';
import { footerNavItems } from './navItems';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container site-footer__inner">
        <p className="site-footer__meta">
          © {year} HEDCSP — Healthcare Equipment Digital Configuration &amp; Support Portal
        </p>
        <nav aria-label="Footer">
          <ul className="site-footer__nav-list" role="list">
            {footerNavItems.map((item) => (
              <li key={item.id}>
                <Link to={item.href}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
