import type { ReactNode } from 'react';
import { Header } from './Header';
import { Footer } from './Footer';
import './AppLayout.css';

export interface AppLayoutProps {
  children: ReactNode;
  currentPath?: string;
}

export function AppLayout({
  children,
  currentPath = '#dashboard',
}: AppLayoutProps): React.JSX.Element {
  return (
    <div className="app-layout">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Header currentPath={currentPath} />
      <main id="main-content" className="app-layout__main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  );
}
