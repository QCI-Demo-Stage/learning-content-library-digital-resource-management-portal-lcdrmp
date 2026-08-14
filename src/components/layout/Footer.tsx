import { footerNavItems } from './navItems';

interface FooterProps {
  productName?: string;
}

export function Footer({ productName = 'HEDCSP' }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="container site-footer__inner">
        <p className="site-footer__meta">
          © {year} {productName}. Healthcare Equipment Digital Configuration &amp; Support Portal.
        </p>
        <nav aria-label="Footer">
          <ul className="site-footer__nav-list" role="list">
            {footerNavItems.map((item) => (
              <li key={item.id}>
                <a href={item.href}>{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
