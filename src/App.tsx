import { Layout } from '@/components/layout'
import './App.css'

function App() {
  return (
    <Layout>
      <div id="top" className="container">
        <section className="page-hero" aria-labelledby="portal-heading">
          <p className="page-hero__brand" id="portal-heading">
            HEDCSP
          </p>
          <h1 className="page-hero__title">
            Configure, support, and update healthcare equipment with confidence.
          </h1>
          <p className="page-hero__lede">
            A secure portal for device configuration, firmware OTA updates, and documentation —
            built for clinicians, technicians, and support teams.
          </p>
          <div className="cluster">
            <a className="btn" href="#devices">
              Browse devices
            </a>
            <a className="btn btn--ghost" href="#docs">
              Open documentation
            </a>
          </div>
        </section>

        <section
          id="dashboard"
          className="grid grid--3 home-features"
          aria-label="Portal capabilities"
        >
          <article className="feature-panel">
            <h2>Device configuration</h2>
            <p>
              Review equipment profiles, apply approved settings, and keep fleets aligned across
              care sites.
            </p>
          </article>
          <article className="feature-panel" id="ota">
            <h2>Firmware OTA updates</h2>
            <p>
              Plan and monitor over-the-air updates with clear status, audit trails, and
              rollback-ready workflows.
            </p>
          </article>
          <article className="feature-panel" id="docs">
            <h2>Documentation &amp; help</h2>
            <p>
              Access manuals, troubleshooting guides, and support pathways from a single, accessible
              knowledge base.
            </p>
          </article>
        </section>

        <section id="devices" className="home-section" aria-labelledby="devices-heading">
          <h2 id="devices-heading">Devices</h2>
          <p>
            Device inventory and configuration workflows will land here in upcoming stories. This
            scaffold is ready for feature modules.
          </p>
        </section>

        <section id="support" className="home-section" aria-labelledby="support-heading">
          <h2 id="support-heading">Support</h2>
          <p>
            Contact channels and ticket intake will integrate with the help system in a later
            release.
          </p>
        </section>
      </div>
    </Layout>
  )
}

export default App
