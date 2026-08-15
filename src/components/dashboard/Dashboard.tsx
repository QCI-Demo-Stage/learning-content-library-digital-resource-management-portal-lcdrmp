import { Link } from 'react-router-dom';
import {
  devices as defaultDevices,
  getDashboardSummary,
  getDeviceStatusLabel,
  type Device,
} from '@/data/devices';
import { DeviceList } from '@/components/devices/DeviceList';

interface DashboardProps {
  devices?: Device[];
}

export function Dashboard({ devices = defaultDevices }: DashboardProps) {
  const summary = getDashboardSummary(devices);
  const recentDevices = devices.slice(0, 4);

  return (
    <div className="dashboard stack">
      <section className="page-intro" aria-labelledby="dashboard-heading">
        <h1 id="dashboard-heading">Dashboard</h1>
        <p>
          Monitor clinical equipment health, prioritize OTA updates, and jump into device support
          workflows.
        </p>
      </section>

      <section className="grid dashboard__metrics" aria-label="Fleet status summary">
        <article className="metric-card col-span-2 col-span-tablet-2 col-span-desktop-3">
          <h2>Total devices</h2>
          <p className="metric-card__value" aria-live="polite">
            {summary.totalDevices}
          </p>
        </article>
        <article className="metric-card col-span-2 col-span-tablet-2 col-span-desktop-3">
          <h2>Online</h2>
          <p className="metric-card__value metric-card__value--success">{summary.online}</p>
        </article>
        <article className="metric-card col-span-2 col-span-tablet-2 col-span-desktop-3">
          <h2>Needs attention</h2>
          <p className="metric-card__value metric-card__value--warning">
            {summary.offline + summary.maintenance}
          </p>
        </article>
        <article className="metric-card col-span-2 col-span-tablet-2 col-span-desktop-3">
          <h2>Updates available</h2>
          <p className="metric-card__value metric-card__value--accent">
            {summary.updatesAvailable}
          </p>
        </article>
      </section>

      <div className="grid dashboard__panels">
        <section
          className="panel col-span-4 col-span-tablet-8 col-span-desktop-7"
          aria-labelledby="recent-devices-heading"
        >
          <div className="flex-between panel__header">
            <h2 id="recent-devices-heading">Recent devices</h2>
            <Link to="/devices">View all devices</Link>
          </div>
          <DeviceList devices={recentDevices} labelledBy="recent-devices-heading" />
        </section>

        <section
          className="panel col-span-4 col-span-tablet-8 col-span-desktop-5"
          aria-labelledby="attention-heading"
        >
          <h2 id="attention-heading">Priority attention</h2>
          <ul className="attention-list" role="list">
            {devices
              .filter((device) => device.status !== 'online')
              .map((device) => (
                <li key={device.id}>
                  <Link className="attention-list__item" to={`/devices/${device.id}`}>
                    <span>
                      <strong>{device.name}</strong>
                      <span className="attention-list__meta">{device.location}</span>
                    </span>
                    <span className={`status-badge status-badge--${device.status}`}>
                      {getDeviceStatusLabel(device.status)}
                    </span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
