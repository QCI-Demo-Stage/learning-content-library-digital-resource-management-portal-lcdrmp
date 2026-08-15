import { Link } from 'react-router-dom';
import type { Device } from '@/types/device';
import { formatDateTime, formatDeviceStatus } from '@/utils/format';
import { StatusBadge } from './StatusBadge';

export interface DeviceDetailProps {
  device: Device;
  onRequestUpdate?: (deviceId: string) => void;
}

export function DeviceDetail({ device, onRequestUpdate }: DeviceDetailProps) {
  const headingId = `device-detail-heading-${device.id}`;

  return (
    <article className="device-detail" aria-labelledby={headingId}>
      <div className="device-detail__header cluster">
        <div className="stack" style={{ gap: '0.35rem' }}>
          <p className="breadcrumb">
            <Link to="/devices">Devices</Link>
            <span aria-hidden="true"> / </span>
            <span>{device.name}</span>
          </p>
          <h1 id={headingId}>{device.name}</h1>
          <p className="device-detail__subtitle">
            {device.model} · Serial {device.serialNumber}
          </p>
        </div>
        <StatusBadge status={device.status} />
      </div>

      <div className="grid device-detail__grid">
        <section
          className="panel col-span-4 col-span-tablet-4 col-span-desktop-6"
          aria-labelledby={`${device.id}-overview`}
        >
          <h2 id={`${device.id}-overview`}>Overview</h2>
          <dl className="detail-list">
            <div>
              <dt>Status</dt>
              <dd>{formatDeviceStatus(device.status)}</dd>
            </div>
            <div>
              <dt>Location</dt>
              <dd>{device.location}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{device.department}</dd>
            </div>
            <div>
              <dt>Last seen</dt>
              <dd>
                <time dateTime={device.lastSeen}>{formatDateTime(device.lastSeen)}</time>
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
              <dt>Support owner</dt>
              <dd>{device.supportOwner}</dd>
            </div>
          </dl>
        </section>

        <section
          className="panel col-span-4 col-span-tablet-8 col-span-desktop-12"
          aria-labelledby={`${device.id}-actions`}
        >
          <h2 id={`${device.id}-actions`}>Actions</h2>
          <div className="cluster device-detail__actions">
            <button
              type="button"
              className="button button--primary"
              onClick={() => onRequestUpdate?.(device.id)}
              aria-describedby={`${device.id}-action-help`}
            >
              Request OTA update
            </button>
            <Link className="button button--secondary" to="/devices">
              Back to device list
            </Link>
          </div>
          <p id={`${device.id}-action-help`} className="help-text">
            OTA requests are queued for clinical engineering review before rollout.
          </p>
          {device.notes ? (
            <aside className="device-detail__notes" aria-label="Device notes">
              <h3>Notes</h3>
              <p>{device.notes}</p>
            </aside>
          ) : null}
        </section>
      </div>
    </article>
  );
}
