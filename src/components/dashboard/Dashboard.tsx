import { Link } from 'react-router-dom';
import type { Device, DeviceSummaryStats } from '@/types/device';
import { DeviceList } from '@/components/devices/DeviceList';

export interface DashboardProps {
  stats: DeviceSummaryStats;
  recentDevices: Device[];
  selectedDeviceId?: string | null;
  onSelectDevice?: (deviceId: string) => void;
}

interface StatCardProps {
  label: string;
  value: number;
  description: string;
  href: string;
}

function StatCard({ label, value, description, href }: StatCardProps) {
  return (
    <article className="stat-card panel" aria-label={`${label}: ${value}`}>
      <p className="stat-card__label">{label}</p>
      <p className="stat-card__value" aria-hidden="true">
        {value}
      </p>
      <p className="stat-card__description">{description}</p>
      <Link className="stat-card__link" to={href}>
        View {label.toLowerCase()}
        <span className="visually-hidden"> devices</span>
      </Link>
    </article>
  );
}

export function Dashboard({
  stats,
  recentDevices,
  selectedDeviceId = null,
  onSelectDevice,
}: DashboardProps) {
  return (
    <div className="dashboard stack" role="region" aria-labelledby="dashboard-heading">
      <div className="page-intro">
        <h1 id="dashboard-heading">Dashboard</h1>
        <p>
          Monitor equipment health, prioritize offline devices, and jump into configuration
          workflows across care areas.
        </p>
      </div>

      <section className="grid" aria-label="Fleet summary">
        <div className="col-span-4 col-span-tablet-4 col-span-desktop-3">
          <StatCard
            label="Total devices"
            value={stats.total}
            description="Registered clinical assets"
            href="/devices"
          />
        </div>
        <div className="col-span-4 col-span-tablet-4 col-span-desktop-3">
          <StatCard
            label="Online"
            value={stats.online}
            description="Reporting within the last hour"
            href="/devices?status=online"
          />
        </div>
        <div className="col-span-4 col-span-tablet-4 col-span-desktop-3">
          <StatCard
            label="Needs attention"
            value={stats.offline + stats.maintenance}
            description="Offline or in maintenance"
            href="/devices?status=attention"
          />
        </div>
        <div className="col-span-4 col-span-tablet-4 col-span-desktop-3">
          <StatCard
            label="Updates available"
            value={stats.updateAvailable}
            description="Firmware ready for review"
            href="/devices?status=update-available"
          />
        </div>
      </section>

      <section className="panel stack" aria-labelledby="recent-devices-heading">
        <div className="flex-between">
          <h2 id="recent-devices-heading">Recent devices</h2>
          <Link to="/devices">View all devices</Link>
        </div>
        <DeviceList
          devices={recentDevices}
          selectedId={selectedDeviceId}
          labelledBy="recent-devices-heading"
          {...(onSelectDevice ? { onSelect: onSelectDevice } : {})}
        />
      </section>
    </div>
  );
}
