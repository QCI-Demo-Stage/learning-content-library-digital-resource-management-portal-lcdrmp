import { Link } from 'react-router-dom';
import { getDeviceStatusLabel, type Device } from '@/data/devices';

interface DeviceDetailProps {
  device: Device;
}

function formatTimestamp(value: string): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function DeviceDetail({ device }: DeviceDetailProps) {
  const headingId = `device-${device.id}-heading`;

  return (
    <article className="device-detail stack" aria-labelledby={headingId}>
      <header className="device-detail__header cluster flex-between">
        <div>
          <p className="eyebrow">
            <Link to="/devices">Devices</Link>
            <span aria-hidden="true"> / </span>
            <span>{device.id}</span>
          </p>
          <h1 id={headingId}>{device.name}</h1>
          <p className="device-detail__subtitle">
            {device.model} · Serial {device.serialNumber}
          </p>
        </div>
        <span
          className={`status-badge status-badge--${device.status}`}
          role="status"
          aria-label={`Device status: ${getDeviceStatusLabel(device.status)}`}
        >
          {getDeviceStatusLabel(device.status)}
        </span>
      </header>

      <section className="device-detail__actions cluster" aria-label="Device actions">
        <button type="button" className="button button--primary">
          Request OTA update
        </button>
        <button type="button" className="button button--secondary">
          Open configuration
        </button>
        <Link className="button button--secondary" to="/docs">
          View documentation
        </Link>
      </section>

      <div className="grid device-detail__grid">
        <section
          className="panel col-span-4 col-span-tablet-4 col-span-desktop-6"
          aria-labelledby={`${device.id}-overview`}
        >
          <h2 id={`${device.id}-overview`}>Overview</h2>
          <dl className="detail-list">
            <div>
              <dt>Location</dt>
              <dd>{device.location}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{device.department}</dd>
            </div>
            <div>
              <dt>Assigned owner</dt>
              <dd>{device.assignedOwner}</dd>
            </div>
            <div>
              <dt>Last seen</dt>
              <dd>
                <time dateTime={device.lastSeen}>{formatTimestamp(device.lastSeen)}</time>
              </dd>
            </div>
          </dl>
        </section>

        <section
          className="panel col-span-4 col-span-tablet-4 col-span-desktop-6"
          aria-labelledby={`${device.id}-config`}
        >
          <h2 id={`${device.id}-config`}>Configuration</h2>
          <dl className="detail-list">
            <div>
              <dt>Firmware version</dt>
              <dd>{device.firmwareVersion}</dd>
            </div>
            <div>
              <dt>Configuration profile</dt>
              <dd>{device.configurationProfile}</dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>{device.notes}</dd>
            </div>
          </dl>
        </section>
      </div>
    </article>
  );
}
