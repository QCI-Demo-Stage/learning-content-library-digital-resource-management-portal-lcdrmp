import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DeviceDetail } from '@/components/devices/DeviceDetail';
import { getDeviceById } from '@/data/devices';

export function DeviceDetailPage() {
  const { deviceId } = useParams<{ deviceId: string }>();
  const device = deviceId ? getDeviceById(deviceId) : undefined;
  const [announcement, setAnnouncement] = useState<string | null>(null);

  if (!device) {
    return (
      <div className="container stack">
        <div className="page-intro">
          <h1>Device not found</h1>
          <p>The requested device could not be located in the inventory.</p>
        </div>
        <Link className="button button--secondary" to="/devices">
          Return to devices
        </Link>
      </div>
    );
  }

  return (
    <div className="container stack">
      <div className="sr-live" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
      <DeviceDetail
        device={device}
        onRequestUpdate={(id) => {
          setAnnouncement(`OTA update requested for device ${id}.`);
        }}
      />
    </div>
  );
}
