import { useId, useMemo, useState, type KeyboardEvent } from 'react';
import { STATUS_LABELS } from '../../../data/devices';
import type { Device, DeviceStatus } from '../../../types/device';
import './DeviceList.css';

export interface DeviceListProps {
  devices: Device[];
  selectedId?: string;
  onSelect?: (device: Device) => void;
  labelledBy?: string;
}

const STATUS_FILTERS: Array<{ value: 'all' | DeviceStatus; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'online', label: 'Online' },
  { value: 'update-available', label: 'Update available' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'offline', label: 'Offline' },
];

export function DeviceList({ devices, selectedId, onSelect, labelledBy }: DeviceListProps) {
  const listId = useId();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | DeviceStatus>('all');
  const [activeIndex, setActiveIndex] = useState(0);

  const filteredDevices = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return devices.filter((device) => {
      const matchesStatus = statusFilter === 'all' || device.status === statusFilter;
      if (!matchesStatus) {
        return false;
      }
      if (!normalized) {
        return true;
      }
      const haystack = [
        device.name,
        device.model,
        device.serialNumber,
        device.location,
        device.department,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [devices, query, statusFilter]);

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    if (filteredDevices.length === 0) {
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((index) => (index + 1) % filteredDevices.length);
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((index) => (index - 1 + filteredDevices.length) % filteredDevices.length);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      setActiveIndex(filteredDevices.length - 1);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const device = filteredDevices[activeIndex];
      if (device) {
        onSelect?.(device);
      }
    }
  };

  return (
    <div className="device-list">
      {!labelledBy ? (
        <h2 id={`${listId}-heading`} className="device-list__heading">
          Devices
        </h2>
      ) : null}

      <div className="device-list__controls">
        <div className="form-field device-list__search">
          <label htmlFor={`${listId}-search`}>Search devices</label>
          <input
            id={`${listId}-search`}
            type="search"
            value={query}
            placeholder="Search by name, model, serial, or location"
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
          />
        </div>
        <div className="form-field device-list__filter">
          <label htmlFor={`${listId}-status`}>Filter by status</label>
          <select
            id={`${listId}-status`}
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as 'all' | DeviceStatus);
              setActiveIndex(0);
            }}
          >
            {STATUS_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p id={`${listId}-count`} className="device-list__count" aria-live="polite">
        {filteredDevices.length} device{filteredDevices.length === 1 ? '' : 's'} shown
      </p>

      {filteredDevices.length === 0 ? (
        <p className="device-list__empty" role="status">
          No devices match your filters. Try clearing search or status filters.
        </p>
      ) : (
        <ul
          className="device-list__items"
          role="listbox"
          aria-label="Device list"
          aria-describedby={`${listId}-count`}
          aria-activedescendant={`${listId}-option-${filteredDevices[activeIndex]?.id ?? 'none'}`}
          tabIndex={0}
          onKeyDown={handleKeyDown}
        >
          {filteredDevices.map((device, index) => {
            const isSelected = device.id === selectedId;
            const isActive = index === activeIndex;
            const optionId = `${listId}-option-${device.id}`;

            return (
              <li key={device.id} role="presentation">
                <button
                  type="button"
                  id={optionId}
                  role="option"
                  className={`device-list__item${isSelected ? ' device-list__item--selected' : ''}${
                    isActive ? ' device-list__item--active' : ''
                  }`}
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveIndex(index);
                    onSelect?.(device);
                  }}
                  onFocus={() => setActiveIndex(index)}
                >
                  <span className="device-list__item-main">
                    <span className="device-list__item-name">{device.name}</span>
                    <span className="device-list__item-meta">
                      {device.model} · {device.location}
                    </span>
                  </span>
                  <span
                    className={`device-list__badge device-list__badge--${device.status}`}
                    aria-label={`Status ${STATUS_LABELS[device.status]}`}
                  >
                    {STATUS_LABELS[device.status]}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
