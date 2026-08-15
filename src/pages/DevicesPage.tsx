import { DeviceList } from '../components/devices';
import { DEVICES } from '../data/devices';
import './DevicesPage.css';

export function DevicesPage(): React.JSX.Element {
  const handleSelect = (deviceId: string): void => {
    window.location.hash = `#devices/${deviceId}`;
  };

  return (
    <div className="container devices-page">
      <header className="devices-page__header">
        <h1 id="devices-heading" className="devices-page__title">
          Devices
        </h1>
        <p className="devices-page__lead">
          Browse registered clinical equipment. Use arrow keys within the list
          to move, and Enter or Space to open a device.
        </p>
      </header>

      <DeviceList
        devices={DEVICES}
        labelledBy="devices-heading"
        onSelect={handleSelect}
      />
    </div>
  );
}
