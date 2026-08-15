import { useMemo, useState, type ReactNode } from 'react';
import { AppLayout, type NavItem } from './components/layout';
import { Dashboard } from './components/dashboard/Dashboard';
import { DEVICES, getDeviceById } from './data/devices';
import { DeviceDetailPage } from './pages/DeviceDetailPage';
import { DevicesPage } from './pages/DevicesPage';
import { SettingsPage } from './pages/SettingsPage';
import type { Device } from './types/device';
import './App.css';

type PortalView = 'dashboard' | 'devices' | 'device-detail' | 'ota' | 'docs' | 'settings';

function PlaceholderPage({ title, description }: { title: string; description: string }) {
  const headingId = `${title.toLowerCase().replace(/\s+/g, '-')}-heading`;
  return (
    <section aria-labelledby={headingId}>
      <h1 id={headingId}>{title}</h1>
      <p>{description}</p>
    </section>
  );
}

function App() {
  const [activeView, setActiveView] = useState<PortalView>('dashboard');
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | undefined>();

  const selectedDevice = useMemo(
    () => (selectedDeviceId ? getDeviceById(selectedDeviceId) : undefined),
    [selectedDeviceId],
  );

  const activeNavId =
    activeView === 'device-detail'
      ? 'devices'
      : activeView === 'settings'
        ? 'settings'
        : activeView;

  const openDevice = (device: Device) => {
    setSelectedDeviceId(device.id);
    setActiveView('device-detail');
  };

  const openDeviceById = (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    setActiveView('device-detail');
  };

  const handleNavigate = (item: NavItem) => {
    if (
      item.id === 'dashboard' ||
      item.id === 'devices' ||
      item.id === 'ota' ||
      item.id === 'docs' ||
      item.id === 'settings'
    ) {
      setActiveView(item.id);
      if (item.id !== 'devices' && item.id !== 'dashboard') {
        setSelectedDeviceId(undefined);
      }
    }
  };

  let content: ReactNode;
  switch (activeView) {
    case 'dashboard':
      content = (
        <Dashboard
          devices={DEVICES}
          onViewDevices={() => setActiveView('devices')}
          onOpenDevice={openDeviceById}
          onOpenSettings={() => setActiveView('settings')}
        />
      );
      break;
    case 'devices':
      content = (
        <DevicesPage
          devices={DEVICES}
          {...(selectedDeviceId !== undefined ? { selectedId: selectedDeviceId } : {})}
          onSelect={openDevice}
        />
      );
      break;
    case 'device-detail':
      content = selectedDevice ? (
        <DeviceDetailPage
          device={selectedDevice}
          onBack={() => setActiveView('devices')}
          onRequestUpdate={() => setActiveView('ota')}
        />
      ) : (
        <PlaceholderPage
          title="Device not found"
          description="The selected device could not be found. Return to the device list to continue."
        />
      );
      break;
    case 'settings':
      content = <SettingsPage />;
      break;
    case 'ota':
      content = (
        <PlaceholderPage
          title="OTA Updates"
          description="Firmware over-the-air campaign scheduling will be available in a later release."
        />
      );
      break;
    case 'docs':
      content = (
        <PlaceholderPage
          title="Documentation"
          description="Clinical and technical documentation help system integration is planned for a later release."
        />
      );
      break;
    default:
      content = null;
  }

  return (
    <AppLayout activeNavId={activeNavId} onNavigate={handleNavigate}>
      {content}
    </AppLayout>
  );
}

export default App;
