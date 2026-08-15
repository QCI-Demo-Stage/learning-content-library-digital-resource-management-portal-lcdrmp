import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { DeviceList } from '@/components/devices/DeviceList';
import { devices } from '@/data/devices';
import type { DeviceStatus } from '@/types/device';

type StatusFilter = 'all' | DeviceStatus | 'attention';

function matchesFilter(status: DeviceStatus, filter: StatusFilter): boolean {
  if (filter === 'all') {
    return true;
  }
  if (filter === 'attention') {
    return status === 'offline' || status === 'maintenance';
  }
  return status === filter;
}

export function DevicesPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const statusParam = searchParams.get('status') ?? 'all';
  const statusFilter = (
    ['all', 'online', 'offline', 'maintenance', 'update-available', 'attention'] as const
  ).includes(statusParam as StatusFilter)
    ? (statusParam as StatusFilter)
    : 'all';

  const filteredDevices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return devices.filter((device) => {
      if (!matchesFilter(device.status, statusFilter)) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      return [device.name, device.model, device.location, device.department]
        .join(' ')
        .toLowerCase()
        .includes(normalizedQuery);
    });
  }, [query, statusFilter]);

  return (
    <div className="container stack">
      <div className="page-intro">
        <h1 id="devices-heading">Devices</h1>
        <p>
          Browse registered clinical equipment, filter by status, and open a device for details.
        </p>
      </div>

      <section className="panel stack" aria-labelledby="devices-heading">
        <div className="device-filters form-grid">
          <div className="form-field">
            <label htmlFor="device-search">Search devices</label>
            <input
              id="device-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by name, model, or location"
              autoComplete="off"
            />
          </div>

          <div className="form-field">
            <label htmlFor="device-status-filter">Status filter</label>
            <select
              id="device-status-filter"
              value={statusFilter}
              onChange={(event) => {
                const next = event.target.value;
                if (next === 'all') {
                  setSearchParams({});
                } else {
                  setSearchParams({ status: next });
                }
              }}
            >
              <option value="all">All statuses</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
              <option value="maintenance">Maintenance</option>
              <option value="update-available">Update available</option>
              <option value="attention">Needs attention</option>
            </select>
          </div>
        </div>

        <p className="help-text" id="device-list-count" aria-live="polite">
          Showing {filteredDevices.length} of {devices.length} devices
        </p>

        <DeviceList
          devices={filteredDevices}
          selectedId={selectedId}
          labelledBy="devices-heading"
          onSelect={(deviceId) => {
            setSelectedId(deviceId);
            void navigate(`/devices/${deviceId}`);
          }}
        />
      </section>
    </div>
  );
}
