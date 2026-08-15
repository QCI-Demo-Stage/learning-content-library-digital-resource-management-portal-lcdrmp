import {
  DEVICE_STATUS_LABELS,
  DEVICES,
  getDeviceStatusCounts,
} from '../data/devices';
import './DashboardPage.css';

const SUMMARY_ORDER = [
  'online',
  'update-available',
  'maintenance',
  'offline',
] as const;

export function DashboardPage(): React.JSX.Element {
  const counts = getDeviceStatusCounts();
  const recentDevices = DEVICES.slice(0, 4);

  return (
    <div className="container dashboard-page">
      <header className="dashboard-page__header">
        <h1 id="dashboard-heading" className="dashboard-page__title">
          Dashboard
        </h1>
        <p className="dashboard-page__lead">
          Operational overview of connected healthcare equipment across the
          facility.
        </p>
      </header>

      <section
        className="grid dashboard-page__summary"
        aria-labelledby="dashboard-summary-heading"
      >
        <h2 id="dashboard-summary-heading" className="sr-only">
          Device status summary
        </h2>
        {SUMMARY_ORDER.map((status) => (
          <article
            key={status}
            className="dashboard-page__stat grid__col-span-2 grid__col-span-md-4 grid__col-span-lg-3"
            aria-labelledby={`stat-${status}-label`}
          >
            <p
              id={`stat-${status}-label`}
              className="dashboard-page__stat-label"
            >
              {DEVICE_STATUS_LABELS[status]}
            </p>
            <p
              className="dashboard-page__stat-value"
              aria-describedby={`stat-${status}-label`}
            >
              <span className="sr-only">Count:</span>
              {counts[status]}
            </p>
          </article>
        ))}
      </section>

      <div className="grid dashboard-page__body">
        <section
          className="dashboard-page__panel grid__col-span-4 grid__col-span-md-8 grid__col-span-lg-8"
          aria-labelledby="dashboard-recent-heading"
        >
          <div className="dashboard-page__panel-head cluster">
            <h2 id="dashboard-recent-heading">Recent devices</h2>
            <a href="#devices" className="dashboard-page__panel-link">
              View all devices
            </a>
          </div>
          <ul className="dashboard-page__recent">
            {recentDevices.map((device) => (
              <li key={device.id}>
                <a
                  className="dashboard-page__recent-link"
                  href={`#devices/${device.id}`}
                >
                  <span className="dashboard-page__recent-name">
                    {device.name}
                  </span>
                  <span className="dashboard-page__recent-meta">
                    {device.location} · {DEVICE_STATUS_LABELS[device.status]}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section
          className="dashboard-page__panel grid__col-span-4 grid__col-span-md-8 grid__col-span-lg-4"
          aria-labelledby="dashboard-actions-heading"
        >
          <h2 id="dashboard-actions-heading">Quick actions</h2>
          <ul className="dashboard-page__actions">
            <li>
              <a href="#devices">Browse device inventory</a>
            </li>
            <li>
              <a href="#ota">Review pending OTA updates</a>
            </li>
            <li>
              <a href="#settings">Open portal settings</a>
            </li>
            <li>
              <a href="#docs">Open documentation help</a>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
