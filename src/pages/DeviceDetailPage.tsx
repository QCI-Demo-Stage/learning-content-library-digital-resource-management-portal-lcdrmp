import { Link, useParams } from 'react-router-dom';
import { DeviceStatusBadge } from '@/components/devices';
import { getDeviceById } from '@/data/devices';
import './DeviceDetailPage.css';

function formatTimestamp(isoDate: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'full',
    timeStyle: 'short',
  }).format(new Date(isoDate));
}

export function DeviceDetailPage() {
  const { deviceId = '' } = useParams();
  const device = getDeviceById(deviceId);

  if (!device) {
    return (
      <div className="container stack device-detail-page">
        <section className="page-intro" aria-labelledby="device-missing-heading">
          <h1 id="device-missing-heading">Device not found</h1>
          <p>
            No device matches identifier <code>{deviceId}</code>. Return to the inventory to choose
            another device.
          </p>
        </section>
        <p>
          <Link className="button button--primary" to="/devices">
            Back to device list
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div className="container stack device-detail-page">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <Link to="/">Dashboard</Link>
          </li>
          <li>
            <Link to="/devices">Devices</Link>
          </li>
          <li aria-current="page">{device.name}</li>
        </ol>
      </nav>

      <header className="device-detail-header" aria-labelledby="device-detail-heading">
        <div className="device-detail-header__copy">
          <h1 id="device-detail-heading">{device.name}</h1>
          <p>
            {device.model} · Serial {device.serialNumber}
          </p>
        </div>
        <DeviceStatusBadge status={device.status} />
      </header>

      <div className="grid device-detail-layout">
        <section
          className="device-detail-panel col-span-4 col-span-tablet-8 col-span-desktop-8"
          aria-labelledby="device-overview-heading"
        >
          <h2 id="device-overview-heading">Overview</h2>
          <dl className="detail-grid">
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
              <dt>Configuration profile</dt>
              <dd>{device.configurationProfile}</dd>
            </div>
            <div>
              <dt>Firmware version</dt>
              <dd>{device.firmwareVersion}</dd>
            </div>
            <div>
              <dt>Last seen</dt>
              <dd>
                <time dateTime={device.lastSeen}>{formatTimestamp(device.lastSeen)}</time>
              </dd>
            </div>
          </dl>
        </section>

        <aside
          className="device-detail-panel col-span-4 col-span-tablet-8 col-span-desktop-4"
          aria-labelledby="device-actions-heading"
        >
          <h2 id="device-actions-heading">Actions</h2>
          <ul className="device-actions" role="list">
            <li>
              <button type="button" className="button button--primary">
                Request configuration sync
              </button>
            </li>
            <li>
              <button type="button" className="button button--secondary">
                Queue OTA update review
              </button>
            </li>
            <li>
              <Link className="button button--secondary" to="/devices">
                Return to inventory
              </Link>
            </li>
          </ul>
          <p className="device-actions__hint" id="device-actions-hint">
            Action buttons are keyboard reachable in tab order and announce their purpose to
            assistive technologies.
          </p>
        </aside>

        <section
          className="device-detail-panel col-span-4 col-span-tablet-8 col-span-desktop-12"
          aria-labelledby="device-notes-heading"
        >
          <h2 id="device-notes-heading">Support notes</h2>
          <p>{device.notes}</p>
        </section>
      </div>
    </div>
  );
}
