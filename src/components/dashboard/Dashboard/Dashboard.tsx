import { getDashboardMetrics, STATUS_LABELS } from '../../../data/devices';
import type { Device } from '../../../types/device';
import './Dashboard.css';

export interface DashboardProps {
  devices: Device[];
  onViewDevices?: () => void;
  onOpenDevice?: (deviceId: string) => void;
  onOpenSettings?: () => void;
}

export function Dashboard({
  devices,
  onViewDevices,
  onOpenDevice,
  onOpenSettings,
}: DashboardProps) {
  const metrics = getDashboardMetrics(devices);
  const attentionDevices = devices.filter(
    (device) =>
      device.status === 'offline' ||
      device.status === 'maintenance' ||
      device.status === 'update-available',
  );

  return (
    <section className="dashboard" aria-labelledby="dashboard-heading">
      <header className="dashboard__header">
        <h1 id="dashboard-heading">Dashboard</h1>
        <p className="dashboard__lede">
          Monitor equipment health, pending OTA updates, and clinical support readiness across the
          facility.
        </p>
        <div className="dashboard__actions" role="group" aria-label="Dashboard shortcuts">
          <button type="button" className="button button--primary" onClick={onViewDevices}>
            View all devices
          </button>
          <button type="button" className="button button--secondary" onClick={onOpenSettings}>
            Open settings
          </button>
        </div>
      </header>

      <ul className="dashboard__metrics grid grid--4" aria-label="Key metrics">
        {metrics.map((metric) => (
          <li key={metric.id}>
            <article
              className={`dashboard-metric dashboard-metric--${metric.tone ?? 'default'}`}
              aria-labelledby={`metric-${metric.id}-label`}
              aria-describedby={`metric-${metric.id}-desc`}
            >
              <h2 id={`metric-${metric.id}-label`} className="dashboard-metric__label">
                {metric.label}
              </h2>
              <p className="dashboard-metric__value">{metric.value}</p>
              <p id={`metric-${metric.id}-desc`} className="dashboard-metric__desc">
                {metric.description}
              </p>
            </article>
          </li>
        ))}
      </ul>

      <section className="dashboard__attention" aria-labelledby="attention-heading">
        <div className="dashboard__attention-header">
          <h2 id="attention-heading">Needs attention</h2>
          <p>Devices with offline, maintenance, or pending update status.</p>
        </div>

        {attentionDevices.length === 0 ? (
          <p role="status">All registered devices are online with no pending actions.</p>
        ) : (
          <ul className="dashboard__attention-list" role="list">
            {attentionDevices.map((device) => (
              <li key={device.id}>
                <button
                  type="button"
                  className="dashboard__attention-item"
                  onClick={() => onOpenDevice?.(device.id)}
                  aria-label={`Open ${device.name}, status ${STATUS_LABELS[device.status]}`}
                >
                  <span>
                    <strong>{device.name}</strong>
                    <span className="dashboard__attention-meta">
                      {device.location} · {device.department}
                    </span>
                  </span>
                  <span
                    className={`dashboard__attention-status dashboard__attention-status--${device.status}`}
                  >
                    {STATUS_LABELS[device.status]}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
