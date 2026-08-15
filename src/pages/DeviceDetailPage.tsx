import { DEVICE_STATUS_LABELS, type Device } from '../data/devices';
import './DeviceDetailPage.css';

export interface DeviceDetailPageProps {
  device: Device | null | undefined;
}

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function DeviceDetailPage({
  device,
}: DeviceDetailPageProps): React.JSX.Element {
  if (!device) {
    return (
      <div className="container device-detail" role="alert">
        <h1 className="device-detail__title">Device not found</h1>
        <p className="device-detail__lead">
          The requested device could not be located. Return to the device list
          to choose another asset.
        </p>
        <p>
          <a href="#devices" className="device-detail__back">
            Back to devices
          </a>
        </p>
      </div>
    );
  }

  const statusLabel = DEVICE_STATUS_LABELS[device.status];

  return (
    <div className="container device-detail">
      <nav className="device-detail__breadcrumb" aria-label="Breadcrumb">
        <ol className="device-detail__breadcrumb-list">
          <li>
            <a href="#devices">Devices</a>
          </li>
          <li aria-current="page">{device.name}</li>
        </ol>
      </nav>

      <header className="device-detail__header">
        <div className="device-detail__heading-block">
          <h1 id="device-detail-heading" className="device-detail__title">
            {device.name}
          </h1>
          <p className="device-detail__lead">
            {device.model} · {device.department}
          </p>
        </div>
        <p
          className={`device-detail__status device-detail__status--${device.status}`}
          aria-label={`Status: ${statusLabel}`}
        >
          {statusLabel}
        </p>
      </header>

      <div
        className="grid device-detail__grid"
        aria-labelledby="device-detail-heading"
      >
        <section
          className="device-detail__panel grid__col-span-4 grid__col-span-md-4 grid__col-span-lg-6"
          aria-labelledby="device-identity-heading"
        >
          <h2 id="device-identity-heading">Identity</h2>
          <dl className="device-detail__dl">
            <div>
              <dt>Serial number</dt>
              <dd>{device.serialNumber}</dd>
            </div>
            <div>
              <dt>Manufacturer</dt>
              <dd>{device.manufacturer}</dd>
            </div>
            <div>
              <dt>Installed</dt>
              <dd>
                <time dateTime={device.installedAt}>{device.installedAt}</time>
              </dd>
            </div>
          </dl>
        </section>

        <section
          className="device-detail__panel grid__col-span-4 grid__col-span-md-4 grid__col-span-lg-6"
          aria-labelledby="device-ops-heading"
        >
          <h2 id="device-ops-heading">Operations</h2>
          <dl className="device-detail__dl">
            <div>
              <dt>Location</dt>
              <dd>{device.location}</dd>
            </div>
            <div>
              <dt>Firmware</dt>
              <dd>{device.firmwareVersion}</dd>
            </div>
            <div>
              <dt>Last seen</dt>
              <dd>
                <time dateTime={device.lastSeen}>
                  {formatTimestamp(device.lastSeen)}
                </time>
              </dd>
            </div>
          </dl>
        </section>

        <section
          className="device-detail__panel grid__col-span-all"
          aria-labelledby="device-notes-heading"
        >
          <h2 id="device-notes-heading">Clinical notes</h2>
          <p>{device.notes}</p>
        </section>
      </div>

      <div
        className="device-detail__actions cluster"
        role="group"
        aria-label="Device actions"
      >
        <a
          className="device-detail__action device-detail__action--primary"
          href={`#devices/${device.id}`}
          aria-current="page"
        >
          Refresh details
        </a>
        <a className="device-detail__action" href="#ota">
          View OTA updates
        </a>
        <a className="device-detail__action" href="#devices">
          Back to device list
        </a>
      </div>
    </div>
  );
}
