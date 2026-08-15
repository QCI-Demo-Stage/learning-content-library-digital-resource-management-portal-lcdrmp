import { Link, useParams } from 'react-router-dom';
import { DeviceDetail } from '@/components/devices/DeviceDetail';
import { getDeviceById } from '@/data/devices';

export function DeviceDetailPage() {
  const { deviceId } = useParams<{ deviceId: string }>();
  const device = deviceId ? getDeviceById(deviceId) : undefined;

  if (!device) {
    return (
      <div className="container stack">
        <section className="page-intro" aria-labelledby="missing-device-heading">
          <h1 id="missing-device-heading">Device not found</h1>
          <p>The requested device could not be located in the inventory.</p>
          <p>
            <Link to="/devices">Return to device list</Link>
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="container">
      <DeviceDetail device={device} />
    </div>
  );
}
