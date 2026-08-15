import { useId, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DeviceList } from '@/components/devices';
import { devices } from '@/data/devices';
import type { DeviceStatus } from '@/types/device';
import './DevicesPage.css';

type StatusFilter = 'all' | DeviceStatus | 'attention';

const FILTER_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All devices' },
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'update-available', label: 'Update available' },
  { value: 'attention', label: 'Needs attention' },
];

function parseStatusFilter(value: string | null): StatusFilter {
  if (
    value === 'online' ||
    value === 'offline' ||
    value === 'maintenance' ||
    value === 'update-available' ||
    value === 'attention'
  ) {
    return value;
  }
  return 'all';
}

export function DevicesPage() {
  const headingId = useId();
  const filterId = useId();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const statusFilter = parseStatusFilter(searchParams.get('status'));

  const filteredDevices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return devices.filter((device) => {
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'attention'
            ? device.status === 'offline' || device.status === 'maintenance'
            : device.status === statusFilter;

      const matchesQuery =
        normalizedQuery.length === 0 ||
        [device.name, device.model, device.location, device.department, device.serialNumber]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);

      return matchesStatus && matchesQuery;
    });
  }, [query, statusFilter]);

  return (
    <div className="container stack devices-page">
      <section className="page-intro" aria-labelledby={headingId}>
        <h1 id={headingId}>Device inventory</h1>
        <p>
          Browse clinical equipment with keyboard-accessible selection, clear status indicators, and
          responsive layouts for mobile through desktop.
        </p>
      </section>

      <section className="devices-toolbar" aria-label="Device filters">
        <div className="form-field">
          <label htmlFor={`${filterId}-search`}>Search devices</label>
          <input
            id={`${filterId}-search`}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, model, location, or serial"
            autoComplete="off"
          />
        </div>

        <div className="form-field">
          <label htmlFor={`${filterId}-status`}>Status filter</label>
          <select
            id={`${filterId}-status`}
            value={statusFilter}
            onChange={(event) => {
              const next = event.target.value as StatusFilter;
              if (next === 'all') {
                setSearchParams({});
              } else {
                setSearchParams({ status: next });
              }
            }}
          >
            {FILTER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </section>

      <p className="devices-page__count" role="status" aria-live="polite">
        Showing {filteredDevices.length} of {devices.length} devices.
      </p>

      <DeviceList devices={filteredDevices} labelledBy={headingId} />
    </div>
  );
}
