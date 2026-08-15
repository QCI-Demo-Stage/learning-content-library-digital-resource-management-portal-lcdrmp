import type { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const focusMain = () => {
    window.requestAnimationFrame(() => {
      document.getElementById('main-content')?.focus();
    });
  };

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content" onClick={focusMain}>
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="site-main" role="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
