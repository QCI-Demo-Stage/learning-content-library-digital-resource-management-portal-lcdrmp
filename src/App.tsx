import { Layout } from '@/components/layout';

export default function App() {
  return (
    <Layout>
      <div className="container stack">
        <section className="page-intro" aria-labelledby="home-heading">
          <h1 id="home-heading">Configure, support, and update clinical equipment</h1>
          <p>
            HEDCSP provides a secure, accessible workspace for device configuration, firmware OTA
            updates, and documentation support across care environments.
          </p>
        </section>

        <section className="grid" aria-label="Portal capability overview">
          <article className="panel col-span-4 col-span-tablet-4 col-span-desktop-4">
            <h2>Device inventory</h2>
            <p>Track deployed equipment, configuration baselines, and support ownership.</p>
          </article>
          <article className="panel col-span-4 col-span-tablet-4 col-span-desktop-4">
            <h2>OTA updates</h2>
            <p>Plan and monitor firmware rollouts with clear status and audit-friendly history.</p>
          </article>
          <article className="panel col-span-4 col-span-tablet-8 col-span-desktop-4">
            <h2>Help &amp; documentation</h2>
            <p>Access procedures, release notes, and guided support content from one place.</p>
          </article>
        </section>
      </div>
    </Layout>
  );
}
