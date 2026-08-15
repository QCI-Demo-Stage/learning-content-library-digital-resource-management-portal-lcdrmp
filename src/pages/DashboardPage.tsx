import { Link } from 'react-router-dom';
import { devices, getDeviceStatusCounts } from '@/data/devices';
import { DeviceStatusBadge } from '@/components/devices';
import './DashboardPage.css';

const statusCounts = getDeviceStatusCounts(devices);

const summaryTiles = [
  {
    id: 'total',
    label: 'Total devices',
    value: statusCounts.total,
    description: 'Registered clinical equipment in this facility group.',
    href: '/devices',
  },
  {
    id: 'online',
    label: 'Online',
    value: statusCounts.online,
    description: 'Devices reporting healthy connectivity.',
    href: '/devices?status=online',
  },
  {
    id: 'updates',
    label: 'Updates available',
    value: statusCounts['update-available'],
    description: 'Devices eligible for firmware OTA review.',
    href: '/devices?status=update-available',
  },
  {
    id: 'attention',
    label: 'Needs attention',
    value: statusCounts.offline + statusCounts.maintenance,
    description: 'Offline or maintenance-state equipment.',
    href: '/devices?status=attention',
  },
] as const;

const recentDevices = [...devices]
  .sort((a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime())
  .slice(0, 4);

export function DashboardPage() {
  return (
    <div className="container stack dashboard-page">
      <section className="page-intro" aria-labelledby="dashboard-heading">
        <h1 id="dashboard-heading">Operations dashboard</h1>
        <p>
          Monitor device health, prioritize support work, and jump into configuration workflows
          across the HEDCSP portal.
        </p>
      </section>

      <section aria-labelledby="dashboard-summary-heading">
        <div className="section-heading">
          <h2 id="dashboard-summary-heading">Fleet summary</h2>
          <p>Live counts across registered equipment. Each tile opens a filtered device view.</p>
        </div>

        <ul className="grid dashboard-summary">
          {summaryTiles.map((tile) => (
            <li key={tile.id} className="col-span-4 col-span-tablet-4 col-span-desktop-3">
              <Link className="dashboard-tile" to={tile.href} aria-describedby={`${tile.id}-desc`}>
                <span className="dashboard-tile__label">{tile.label}</span>
                <span className="dashboard-tile__value" aria-hidden="true">
                  {tile.value}
                </span>
                <span className="visually-hidden">{`${tile.value} ${tile.label}`}</span>
                <span id={`${tile.id}-desc`} className="dashboard-tile__desc">
                  {tile.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid dashboard-panels">
        <section
          className="dashboard-panel col-span-4 col-span-tablet-8 col-span-desktop-7"
          aria-labelledby="recent-activity-heading"
        >
          <div className="section-heading">
            <h2 id="recent-activity-heading">Recently reported devices</h2>
            <p>Newest heartbeat activity from the facility inventory.</p>
          </div>

          <ul className="recent-device-list" role="list">
            {recentDevices.map((device) => (
              <li key={device.id} className="recent-device-list__item">
                <div className="recent-device-list__copy">
                  <Link to={`/devices/${device.id}`}>{device.name}</Link>
                  <p>
                    {device.location} · {device.department}
                  </p>
                </div>
                <DeviceStatusBadge status={device.status} />
              </li>
            ))}
          </ul>
        </section>

        <section
          className="dashboard-panel col-span-4 col-span-tablet-8 col-span-desktop-5"
          aria-labelledby="quick-actions-heading"
        >
          <div className="section-heading">
            <h2 id="quick-actions-heading">Quick actions</h2>
            <p>Common workflows for configuration and support teams.</p>
          </div>

          <ul className="quick-actions" role="list">
            <li>
              <Link className="button button--primary" to="/devices">
                Browse device inventory
              </Link>
            </li>
            <li>
              <Link className="button button--secondary" to="/settings">
                Open portal settings
              </Link>
            </li>
            <li>
              <a className="button button--secondary" href="/#ota">
                Review OTA readiness
              </a>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
}
