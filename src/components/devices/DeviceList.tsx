import { useCallback, useId, useMemo, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Device } from '@/types/device';
import { DeviceStatusBadge } from './DeviceStatusBadge';
import './DeviceList.css';

export interface DeviceListProps {
  devices: Device[];
  labelledBy?: string;
  onSelectionChange?: (deviceId: string | null) => void;
  initialSelectedId?: string | null;
}

function formatLastSeen(isoDate: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(isoDate));
}

export function DeviceList({
  devices,
  labelledBy,
  onSelectionChange,
  initialSelectedId = null,
}: DeviceListProps) {
  const navigate = useNavigate();
  const listId = useId();
  const [selectedId, setSelectedId] = useState<string | null>(initialSelectedId);
  const [activeIndex, setActiveIndex] = useState(0);

  const selectedDevice = useMemo(
    () => devices.find((device) => device.id === selectedId) ?? null,
    [devices, selectedId],
  );

  const updateSelection = useCallback(
    (deviceId: string) => {
      setSelectedId(deviceId);
      onSelectionChange?.(deviceId);
    },
    [onSelectionChange],
  );

  const openDetails = useCallback(
    (deviceId: string) => {
      navigate(`/devices/${deviceId}`);
    },
    [navigate],
  );

  const focusOption = (index: number) => {
    const option = document.getElementById(`${listId}-option-${index}`);
    option?.focus();
  };

  const handleListKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (devices.length === 0) {
      return;
    }

    let nextIndex = activeIndex;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        nextIndex = Math.min(activeIndex + 1, devices.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        nextIndex = Math.max(activeIndex - 1, 0);
        break;
      case 'Home':
        event.preventDefault();
        nextIndex = 0;
        break;
      case 'End':
        event.preventDefault();
        nextIndex = devices.length - 1;
        break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const device = devices[activeIndex];
        if (device) {
          updateSelection(device.id);
          if (event.key === 'Enter') {
            openDetails(device.id);
          }
        }
        return;
      }
      default:
        return;
    }

    setActiveIndex(nextIndex);
    focusOption(nextIndex);
  };

  if (devices.length === 0) {
    return (
      <div className="device-list device-list--empty" role="status">
        <p>No devices match the current filters.</p>
      </div>
    );
  }

  return (
    <div className="device-list">
      <ul
        id={listId}
        className="device-list__items"
        role="listbox"
        aria-labelledby={labelledBy}
        aria-activedescendant={`${listId}-option-${activeIndex}`}
        tabIndex={0}
        onKeyDown={handleListKeyDown}
      >
        {devices.map((device, index) => {
          const isSelected = device.id === selectedId;
          const optionId = `${listId}-option-${index}`;

          return (
            <li
              key={device.id}
              id={optionId}
              className="device-list__item"
              role="option"
              aria-selected={isSelected}
              tabIndex={index === activeIndex ? 0 : -1}
              onClick={() => {
                setActiveIndex(index);
                updateSelection(device.id);
              }}
              onDoubleClick={() => openDetails(device.id)}
              onFocus={() => setActiveIndex(index)}
            >
              <div className="device-list__item-main">
                <span className="device-list__name">{device.name}</span>
                <DeviceStatusBadge status={device.status} />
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
                    <time dateTime={device.lastSeen}>{formatLastSeen(device.lastSeen)}</time>
                  </dd>
                </div>
              </dl>
            </li>
          );
        })}
      </ul>

      <div className="device-list__footer">
        <p className="device-list__selection" role="status" aria-live="polite">
          {selectedDevice
            ? `Selected device: ${selectedDevice.name} (${selectedDevice.serialNumber}).`
            : 'No device selected. Use arrow keys to move, Space to select, Enter to open details.'}
        </p>
        <button
          type="button"
          className="button button--secondary"
          disabled={!selectedDevice}
          onClick={() => {
            if (selectedDevice) {
              openDetails(selectedDevice.id);
            }
          }}
        >
          View selected device details
        </button>
      </div>
    </div>
  );
}
