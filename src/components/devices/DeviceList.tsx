import type { KeyboardEvent } from 'react';
import { useId, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { devices as defaultDevices, getDeviceStatusLabel, type Device } from '@/data/devices';

interface DeviceListProps {
  devices?: Device[];
  labelledBy?: string;
  onSelect?: (deviceId: string) => void;
}

export function DeviceList({ devices = defaultDevices, labelledBy, onSelect }: DeviceListProps) {
  const navigate = useNavigate();
  const listId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(devices[0]?.id ?? null);

  const focusIndex = (index: number) => {
    setActiveIndex(index);
  };

  const activateDevice = (index: number) => {
    const device = devices[index];
    if (!device) {
      return;
    }
    setActiveIndex(index);
    setSelectedId(device.id);
    onSelect?.(device.id);
    navigate(`/devices/${device.id}`);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (devices.length === 0) {
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        focusIndex((activeIndex + 1) % devices.length);
        break;
      case 'ArrowUp':
        event.preventDefault();
        focusIndex((activeIndex - 1 + devices.length) % devices.length);
        break;
      case 'Home':
        event.preventDefault();
        focusIndex(0);
        break;
      case 'End':
        event.preventDefault();
        focusIndex(devices.length - 1);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        activateDevice(activeIndex);
        break;
      default:
        break;
    }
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
      id={listId}
      className="device-list"
      role="listbox"
      aria-label={labelledBy ? undefined : 'Device inventory'}
      aria-labelledby={labelledBy}
      aria-activedescendant={`${listId}-option-${activeIndex}`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {devices.map((device, index) => {
        const selected = selectedId === device.id;
        const optionId = `${listId}-option-${index}`;

        return (
          <li
            key={device.id}
            id={optionId}
            className={`device-list__item${index === activeIndex ? ' is-active' : ''}${
              selected ? ' is-selected' : ''
            }`}
            role="option"
            aria-selected={selected}
            onClick={() => activateDevice(index)}
            onMouseEnter={() => focusIndex(index)}
          >
            <span className="device-list__title">
              <span className="device-list__name">{device.name}</span>
              <span
                className={`status-badge status-badge--${device.status}`}
                aria-label={`Status: ${getDeviceStatusLabel(device.status)}`}
              >
                {getDeviceStatusLabel(device.status)}
              </span>
            </span>
            <span className="device-list__meta">
              <span>
                {device.model} · {device.location}
              </span>
              <span className="device-list__serial">SN {device.serialNumber}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
