import './HomePage.css';

export function HomePage(): React.JSX.Element {
  return (
    <div className="container home-page">
      <section className="home-page__intro" aria-labelledby="home-heading">
        <p className="home-page__eyebrow">Foundation scaffold</p>
        <h1 id="home-heading" className="home-page__title">
          Configure, update, and support clinical equipment
        </h1>
        <p className="home-page__lead">
          HEDCSP provides a secure portal for device configuration, firmware OTA
          updates, and documentation—ready for feature development on this
          accessible React foundation.
        </p>
      </section>

      <section
        className="grid home-page__grid"
        aria-label="Portal capability overview"
      >
        <article className="home-page__panel grid__col-span-4 grid__col-span-md-4 grid__col-span-lg-4">
          <h2>Device configuration</h2>
          <p>
            Manage equipment profiles and settings with a consistent layout grid
            across mobile, tablet, and desktop.
          </p>
        </article>
        <article className="home-page__panel grid__col-span-4 grid__col-span-md-4 grid__col-span-lg-4">
          <h2>OTA updates</h2>
          <p>
            Integration points for firmware over-the-air workflows are prepared
            for upcoming epic work.
          </p>
        </article>
        <article className="home-page__panel grid__col-span-4 grid__col-span-md-8 grid__col-span-lg-4">
          <h2>Help &amp; documentation</h2>
          <p>
            Semantic landmarks and theming support a clear path to the
            documentation help system.
          </p>
        </article>
      </section>
    </div>
  );
}
