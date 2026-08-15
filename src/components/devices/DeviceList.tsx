import type { KeyboardEvent } from 'react';
import type { Device } from '@/types/device';
import { formatDateTime, formatDeviceStatus } from '@/utils/format';
import { StatusBadge } from './StatusBadge';

export interface DeviceListProps {
  devices: Device[];
  selectedId?: string | null;
  onSelect?: (deviceId: string) => void;
  labelledBy?: string;
}

export function DeviceList({ devices, selectedId = null, onSelect, labelledBy }: DeviceListProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    const options = Array.from(
      event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]'),
    );
    if (options.length === 0) {
      return;
    }

    const currentIndex = options.findIndex((option) => option === document.activeElement);
    if (currentIndex < 0) {
      return;
    }

    let nextIndex = currentIndex;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        nextIndex = (currentIndex + 1) % options.length;
        break;
      case 'ArrowUp':
        event.preventDefault();
        nextIndex = (currentIndex - 1 + options.length) % options.length;
        break;
      case 'Home':
        event.preventDefault();
        nextIndex = 0;
        break;
      case 'End':
        event.preventDefault();
        nextIndex = options.length - 1;
        break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const deviceId = options[currentIndex]?.dataset.deviceId;
        if (deviceId) {
          onSelect?.(deviceId);
        }
        return;
      }
      default:
        return;
    }

    options[nextIndex]?.focus();
  };

  if (devices.length === 0) {
    return (
      <div className="empty-state" role="status">
        <p>No devices match the current filters.</p>
      </div>
    );
  }

  return (
    <ul
      className="device-list"
      role="listbox"
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : 'Device inventory'}
      onKeyDown={handleKeyDown}
    >
      {devices.map((device, index) => {
        const selected = device.id === selectedId;
        const optionId = `device-option-${device.id}`;

        return (
          <li key={device.id} role="presentation">
            <div
              id={optionId}
              className="device-list__item"
              role="option"
              tabIndex={selected || (selectedId == null && index === 0) ? 0 : -1}
              aria-selected={selected}
              aria-label={`${device.name}, ${formatDeviceStatus(device.status)}, ${device.location}`}
              data-device-id={device.id}
              onClick={() => onSelect?.(device.id)}
            >
              <div className="device-list__primary">
                <span className="device-list__name">{device.name}</span>
                <StatusBadge status={device.status} />
              </div>
              <dl className="device-list__meta">
                <div>
                  <dt>Model</dt>
                  <dd>{device.model}</dd>
                </div>
                <div>
                  <dt>Location</dt>
                  <dd>{device.location}</dd>
                </div>
                <div>
                  <dt>Last seen</dt>
                  <dd>
                    <time dateTime={device.lastSeen}>{formatDateTime(device.lastSeen)}</time>
                  </dd>
                </div>
              </dl>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
