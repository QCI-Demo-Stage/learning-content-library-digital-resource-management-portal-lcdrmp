import { DeviceList } from '../../components/devices/DeviceList';
import type { Device } from '../../types/device';
import './DevicesPage.css';

export interface DevicesPageProps {
  devices: Device[];
  selectedId?: string;
  onSelect?: (device: Device) => void;
}

export function DevicesPage({ devices, selectedId, onSelect }: DevicesPageProps) {
  return (
    <section className="devices-page" aria-labelledby="devices-page-heading">
      <header className="devices-page__header">
        <h1 id="devices-page-heading">Device inventory</h1>
        <p className="devices-page__lede">
          Browse registered clinical equipment. Use search, filters, and keyboard arrows to select a
          device.
        </p>
      </header>
      <DeviceList
        devices={devices}
        {...(selectedId !== undefined ? { selectedId } : {})}
        {...(onSelect !== undefined ? { onSelect } : {})}
        labelledBy="devices-page-heading"
      />
    </section>
  );
}
