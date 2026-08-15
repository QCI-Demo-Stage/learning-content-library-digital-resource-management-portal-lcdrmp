import type { KeyboardEvent } from 'react';
import { STATUS_LABELS } from '../../data/devices';
import type { Device } from '../../types/device';
import './DeviceDetailPage.css';

export interface DeviceDetailPageProps {
  device: Device;
  onBack?: () => void;
  onRequestUpdate?: (deviceId: string) => void;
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

export function DeviceDetailPage({ device, onBack, onRequestUpdate }: DeviceDetailPageProps) {
  const headingId = `device-detail-${device.id}`;
  const statusLabel = STATUS_LABELS[device.status];

  const handleBackKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onBack?.();
    }
  };

  return (
    <article className="device-detail" aria-labelledby={headingId}>
      <header className="device-detail__header">
        <div className="device-detail__heading-block">
          {onBack ? (
            <button
              type="button"
              className="button button--secondary device-detail__back"
              onClick={onBack}
              onKeyDown={handleBackKeyDown}
              aria-label="Back to device list"
            >
              Back to devices
            </button>
          ) : null}
          <p className="device-detail__eyebrow">{device.department}</p>
          <h1 id={headingId}>{device.name}</h1>
          <p className="device-detail__lede">
            {device.manufacturer} · Model {device.model} · Serial {device.serialNumber}
          </p>
        </div>
        <p
          className={`device-detail__status device-detail__status--${device.status}`}
          role="status"
          aria-label={`Device status: ${statusLabel}`}
        >
          {statusLabel}
        </p>
      </header>

      <div className="device-detail__grid">
        <section className="device-detail__section" aria-labelledby={`${headingId}-overview`}>
          <h2 id={`${headingId}-overview`}>Overview</h2>
          <dl className="device-detail__dl">
            <div>
              <dt>Location</dt>
              <dd>{device.location}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{device.department}</dd>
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

        <section className="device-detail__section" aria-labelledby={`${headingId}-support`}>
          <h2 id={`${headingId}-support`}>Support</h2>
          <dl className="device-detail__dl">
            <div>
              <dt>Support contact</dt>
              <dd>
                <a href={`mailto:${device.supportContact}`}>{device.supportContact}</a>
              </dd>
            </div>
            <div>
              <dt>Notes</dt>
              <dd>{device.notes}</dd>
            </div>
          </dl>
        </section>
      </div>

      <div className="device-detail__actions" role="group" aria-label="Device actions">
        {device.status === 'update-available' ? (
          <button
            type="button"
            className="button button--primary"
            onClick={() => onRequestUpdate?.(device.id)}
            aria-describedby={`${headingId}-update-help`}
          >
            Schedule OTA update
          </button>
        ) : null}
        <a className="button button--secondary" href={`#docs-${device.id}`}>
          Open device documentation
        </a>
      </div>
      {device.status === 'update-available' ? (
        <p id={`${headingId}-update-help`} className="device-detail__help">
          Opens the OTA scheduling workflow for firmware newer than {device.firmwareVersion}.
        </p>
      ) : null}
    </article>
  );
}
