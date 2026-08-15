import { useId, useMemo, useState } from 'react';
import { DeviceList } from '@/components/devices/DeviceList';
import { devices, type DeviceStatus } from '@/data/devices';

const statusFilters: Array<{ value: 'all' | DeviceStatus; label: string }> = [
  { value: 'all', label: 'All statuses' },
  { value: 'online', label: 'Online' },
  { value: 'offline', label: 'Offline' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'update-available', label: 'Update available' },
];

export function DevicesPage() {
  const headingId = useId();
  const listHeadingId = useId();
  const filterId = useId();
  const searchId = useId();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | DeviceStatus>('all');

  const filteredDevices = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return devices.filter((device) => {
      const matchesStatus = status === 'all' || device.status === status;
      const matchesQuery =
        normalized.length === 0 ||
        device.name.toLowerCase().includes(normalized) ||
        device.model.toLowerCase().includes(normalized) ||
        device.serialNumber.toLowerCase().includes(normalized) ||
        device.location.toLowerCase().includes(normalized);
      return matchesStatus && matchesQuery;
    });
  }, [query, status]);

  return (
    <div className="container stack">
      <section className="page-intro" aria-labelledby={headingId}>
        <h1 id={headingId}>Devices</h1>
        <p>Browse the equipment inventory and open a device for configuration or support.</p>
      </section>

      <form
        className="filter-bar cluster"
        role="search"
        aria-label="Filter devices"
        onSubmit={(event) => event.preventDefault()}
      >
        <div className="field field--inline">
          <label className="field-label" htmlFor={searchId}>
            Search devices
          </label>
          <input
            id={searchId}
            type="search"
            name="q"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Name, model, serial, or location"
            autoComplete="off"
          />
        </div>
        <div className="field field--inline">
          <label className="field-label" htmlFor={filterId}>
            Status
          </label>
          <select
            id={filterId}
            name="status"
            value={status}
            onChange={(event) => setStatus(event.target.value as 'all' | DeviceStatus)}
          >
            {statusFilters.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </form>

      <section className="panel" aria-labelledby={listHeadingId}>
        <h2 id={listHeadingId} className="visually-hidden">
          Device inventory results
        </h2>
        <p className="result-count" role="status" aria-live="polite">
          Showing {filteredDevices.length} of {devices.length} devices
        </p>
        <DeviceList devices={filteredDevices} labelledBy={listHeadingId} />
      </section>
    </div>
  );
}
