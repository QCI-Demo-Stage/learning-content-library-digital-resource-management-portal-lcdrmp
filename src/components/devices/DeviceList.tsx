import { useCallback, useId, useMemo, useRef, useState } from 'react';
import {
  DEVICE_STATUS_LABELS,
  type Device,
  type DeviceStatus,
} from '../../data/devices';
import './DeviceList.css';

export interface DeviceListProps {
  devices: readonly Device[];
  selectedId?: string | null;
  onSelect?: (deviceId: string) => void;
  labelledBy?: string;
}

function statusClass(status: DeviceStatus): string {
  return `device-list__status device-list__status--${status}`;
}

export function DeviceList({
  devices,
  selectedId = null,
  onSelect,
  labelledBy,
}: DeviceListProps): React.JSX.Element {
  const listId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const [filter, setFilter] = useState('');
  const optionRefs = useRef<Array<HTMLLIElement | null>>([]);

  const filteredDevices = useMemo(() => {
    const query = filter.trim().toLowerCase();
    if (!query) {
      return devices;
    }
    return devices.filter((device) => {
      const haystack = [
        device.name,
        device.model,
        device.serialNumber,
        device.location,
        device.department,
        DEVICE_STATUS_LABELS[device.status],
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [devices, filter]);

  const focusOption = useCallback((index: number) => {
    optionRefs.current[index]?.focus();
  }, []);

  const selectDevice = useCallback(
    (deviceId: string, index: number) => {
      setActiveIndex(index);
      onSelect?.(deviceId);
    },
    [onSelect],
  );

  const handleOptionKeyDown = (
    event: React.KeyboardEvent<HTMLLIElement>,
    index: number,
  ): void => {
    if (filteredDevices.length === 0) {
      return;
    }

    let nextIndex = index;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        nextIndex = Math.min(index + 1, filteredDevices.length - 1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        nextIndex = Math.max(index - 1, 0);
        break;
      case 'Home':
        event.preventDefault();
        nextIndex = 0;
        break;
      case 'End':
        event.preventDefault();
        nextIndex = filteredDevices.length - 1;
        break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        const device = filteredDevices[index];
        if (device) {
          selectDevice(device.id, index);
        }
        return;
      }
      default:
        return;
    }

    setActiveIndex(nextIndex);
    focusOption(nextIndex);
  };

  return (
    <section
      className="device-list"
      aria-labelledby={labelledBy}
      data-testid="device-list"
    >
      <div className="device-list__toolbar">
        <label
          className="device-list__filter-label"
          htmlFor={`${listId}-filter`}
        >
          Filter devices
        </label>
        <input
          id={`${listId}-filter`}
          className="device-list__filter"
          type="search"
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value);
            setActiveIndex(0);
          }}
          placeholder="Search by name, model, location…"
          autoComplete="off"
        />
        <p className="device-list__count" aria-live="polite">
          {filteredDevices.length} device
          {filteredDevices.length === 1 ? '' : 's'} shown
        </p>
      </div>

      {filteredDevices.length === 0 ? (
        <p className="device-list__empty" role="status">
          No devices match your filter.
        </p>
      ) : (
        <ul
          id={`${listId}-options`}
          className="device-list__options"
          role="listbox"
          aria-label="Registered devices"
        >
          {filteredDevices.map((device, index) => {
            const isSelected = selectedId === device.id;
            const isActive = index === activeIndex;
            return (
              <li
                key={device.id}
                id={`${listId}-option-${device.id}`}
                ref={(node) => {
                  optionRefs.current[index] = node;
                }}
                className="device-list__option"
                role="option"
                aria-selected={isSelected}
                tabIndex={isActive ? 0 : -1}
                data-active={isActive ? 'true' : 'false'}
                onClick={() => selectDevice(device.id, index)}
                onFocus={() => setActiveIndex(index)}
                onKeyDown={(event) => handleOptionKeyDown(event, index)}
              >
                <div className="device-list__option-main">
                  <span className="device-list__name">{device.name}</span>
                  <span className={statusClass(device.status)}>
                    {DEVICE_STATUS_LABELS[device.status]}
                  </span>
                </div>
                <div className="device-list__meta">
                  <span>{device.model}</span>
                  <span aria-hidden="true">·</span>
                  <span>{device.location}</span>
                  <span aria-hidden="true">·</span>
                  <span>{device.department}</span>
                </div>
                <span className="sr-only">
                  Serial number {device.serialNumber}. Firmware{' '}
                  {device.firmwareVersion}.
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
