import { Link } from 'react-router-dom';
import './HomePage.css';

/**
 * Landing page for the HEDCSP portal — brand-led first viewport.
 */
export function HomePage() {
  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="home-hero-heading">
        <div className="home-hero__content">
          <p className="home-hero__brand">HEDCSP</p>
          <h1 id="home-hero-heading" className="home-hero__title">
            Configure and support healthcare equipment with confidence
          </h1>
          <p className="home-hero__lede">
            One portal for device configuration, OTA firmware updates, and guided documentation —
            designed for clinical and technical teams.
          </p>
          <div className="home-hero__actions">
            <Link to="/equipment" className="button button--primary">
              Browse equipment
            </Link>
            <Link to="/docs" className="button button--secondary">
              Open documentation
            </Link>
          </div>
        </div>
      </section>

      <section className="home-next" aria-labelledby="home-next-heading">
        <h2 id="home-next-heading">What you can do next</h2>
        <p>
          Use the primary navigation to manage equipment records, schedule firmware updates, or open
          the help system. Every layout region supports keyboard navigation and screen readers.
        </p>
      </section>
    </div>
  );
}
