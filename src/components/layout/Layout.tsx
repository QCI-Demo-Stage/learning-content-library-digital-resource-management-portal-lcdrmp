import type { ReactNode } from 'react'
import { Footer } from './Footer'
import { Header } from './Header'
import './Layout.css'

export interface LayoutProps {
  children: ReactNode
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <Header />
      <main id="main-content" className="app-main" role="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </div>
  )
}
