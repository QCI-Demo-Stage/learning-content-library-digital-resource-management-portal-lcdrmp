import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer/Footer';
import { Header } from '@/components/layout/Header/Header';
import '@/components/layout/AppShell/AppShell.css';

interface AppShellProps {
  children: ReactNode;
}

/**
 * Application shell composing header, main landmark, and footer.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="app-shell">
      <Header />
      <main id="main-content" className="app-shell__main" tabIndex={-1}>
        <div className="container">{children}</div>
      </main>
      <Footer />
    </div>
  );
}
