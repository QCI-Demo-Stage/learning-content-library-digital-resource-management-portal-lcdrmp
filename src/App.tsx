import { AppShell } from '@/components/layout/AppShell/AppShell';
import './App.css';

function App() {
  return (
    <AppShell>
      <section className="home-hero" aria-labelledby="home-heading">
        <p className="home-hero__eyebrow">Portal foundation</p>
        <h1 id="home-heading" className="home-hero__title">
          HEDCSP
        </h1>
        <p className="home-hero__lead">
          Configure, support, and update healthcare equipment from a single
          accessible workspace built for clinical engineering teams.
        </p>
        <div className="home-hero__actions cluster">
          <a className="button button--primary" href="#devices">
            Browse devices
          </a>
          <a className="button button--ghost" href="#docs">
            Open documentation
          </a>
        </div>
      </section>

      <section className="home-features" aria-labelledby="capabilities-heading">
        <h2 id="capabilities-heading" className="visually-hidden">
          Core capabilities
        </h2>
        <div className="grid">
          <article className="feature-panel col-4 col-tablet-4 col-desktop-4">
            <h3>Device configuration</h3>
            <p>
              Centralize digital configuration workflows for connected medical
              equipment across clinical sites.
            </p>
          </article>
          <article className="feature-panel col-4 col-tablet-4 col-desktop-4">
            <h3>OTA firmware updates</h3>
            <p>
              Plan and monitor secure over-the-air updates with clear status and
              audit-friendly history.
            </p>
          </article>
          <article className="feature-panel col-4 col-tablet-4 col-desktop-4">
            <h3>Support documentation</h3>
            <p>
              Give technicians guided help content that stays discoverable on
              every screen size.
            </p>
          </article>
        </div>
      </section>
    </AppShell>
  );
}

export default App;
