import { useState } from 'react';
import { AppLayout, type NavItem } from './components/layout';
import './App.css';

function App() {
  const [activeNavId, setActiveNavId] = useState('dashboard');

  const handleNavigate = (item: NavItem) => {
    setActiveNavId(item.id);
  };

  return (
    <AppLayout activeNavId={activeNavId} onNavigate={handleNavigate}>
      <section className="home-hero" aria-labelledby="home-heading">
        <p className="home-hero__eyebrow">
          Healthcare Equipment Digital Configuration &amp; Support
        </p>
        <h1 id="home-heading" className="home-hero__title">
          HEDCSP
        </h1>
        <p className="home-hero__lede">
          Configure devices, manage firmware OTA updates, and access clinical support documentation
          from a single accessible portal.
        </p>
        <div className="home-hero__actions">
          <a className="button button--primary" href="#devices">
            Browse devices
          </a>
          <a className="button button--secondary" href="#docs">
            Open documentation
          </a>
        </div>
      </section>

      <section className="home-features" aria-labelledby="features-heading">
        <h2 id="features-heading">Built for clinical operations</h2>
        <p className="home-features__intro">
          This foundation provides layout, theming, and responsive structure for upcoming portal
          features.
        </p>
        <div className="grid grid--3">
          <article className="feature">
            <h3>Device configuration</h3>
            <p>
              Centralize equipment profiles and configuration workflows with clear audit trails.
            </p>
          </article>
          <article className="feature">
            <h3>OTA updates</h3>
            <p>Roll out firmware safely with scheduled campaigns and status visibility.</p>
          </article>
          <article className="feature">
            <h3>Support docs</h3>
            <p>Give clinicians and technicians searchable help aligned to each device family.</p>
          </article>
        </div>
      </section>
    </AppLayout>
  );
}

export default App;
