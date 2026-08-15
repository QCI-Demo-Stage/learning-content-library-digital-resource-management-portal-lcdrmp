import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import './Layout.css';
import { SkipLink } from './SkipLink';

/**
 * Application shell composing skip link, header, main content outlet, and footer.
 */
export function Layout() {
  return (
    <div className="app-shell">
      <SkipLink />
      <Header />
      <main id="main-content" className="app-shell__main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
