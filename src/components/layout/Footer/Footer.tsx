import './Footer.css';

export interface FooterLink {
  id: string;
  label: string;
  href: string;
}

export interface FooterProps {
  productName?: string;
  links?: FooterLink[];
  year?: number;
}

const DEFAULT_LINKS: FooterLink[] = [
  { id: 'privacy', label: 'Privacy', href: '#privacy' },
  { id: 'accessibility', label: 'Accessibility', href: '#accessibility' },
  { id: 'status', label: 'System status', href: '#status' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export function Footer({
  productName = 'HEDCSP',
  links = DEFAULT_LINKS,
  year = new Date().getFullYear(),
}: FooterProps) {
  return (
    <footer className="site-footer" role="contentinfo">
      <div className="site-footer__inner container">
        <div className="site-footer__brand">
          <p className="site-footer__name">{productName}</p>
          <p className="site-footer__copy">
            © {year} Healthcare Equipment Digital Configuration &amp; Support Portal. All rights
            reserved.
          </p>
        </div>

        <nav className="site-footer__nav" aria-label="Footer">
          <ul className="site-footer__list" role="list">
            {links.map((link) => (
              <li key={link.id}>
                <a className="site-footer__link" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
