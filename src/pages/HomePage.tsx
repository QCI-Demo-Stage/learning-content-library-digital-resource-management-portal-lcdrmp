export function HomePage() {
  return (
    <>
      <section className="page-hero" aria-labelledby="hero-brand">
        <p id="hero-brand" className="page-hero__brand">
          HEDCSP
        </p>
        <h1 className="page-hero__title">
          Configure, update, and support healthcare equipment from one portal.
        </h1>
        <p className="page-hero__lead">
          The Healthcare Equipment Digital Configuration &amp; Support Portal gives
          clinical engineering teams a responsive, accessible workspace for device
          configuration, firmware OTA updates, and documentation.
        </p>
      </section>

      <section className="page-section" aria-labelledby="foundation-heading">
        <h2 id="foundation-heading">Project foundation</h2>
        <p>
          This release establishes the React and TypeScript application shell: tooling,
          core layout (header, navigation drawer, footer), CI quality gates, and
          accessibility baselines aligned with WCAG expectations.
        </p>
      </section>
    </>
  )
}
