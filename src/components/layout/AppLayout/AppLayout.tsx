import type { ReactNode } from 'react';
import { Footer } from '../Footer';
import { Header } from '../Header';
import type { NavItem } from '../navItems';
import './AppLayout.css';

export interface AppLayoutProps {
  children: ReactNode;
  activeNavId?: string;
  onNavigate?: (item: NavItem) => void;
}

export function AppLayout({ children, activeNavId, onNavigate }: AppLayoutProps) {
  return (
    <div className="app-layout">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Header
        {...(activeNavId !== undefined ? { activeNavId } : {})}
        {...(onNavigate !== undefined ? { onNavigate } : {})}
      />
      <main id="main-content" className="app-layout__main" role="main" tabIndex={-1}>
        <div className="container">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
