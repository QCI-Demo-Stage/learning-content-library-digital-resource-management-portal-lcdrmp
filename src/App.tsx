import { AppLayout } from './components/layout';
import { getDeviceById } from './data/devices';
import { useHashRoute } from './hooks/useHashRoute';
import { DashboardPage } from './pages/DashboardPage';
import { DeviceDetailPage } from './pages/DeviceDetailPage';
import { DevicesPage } from './pages/DevicesPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { SettingsPage } from './pages/SettingsPage';
import { ThemeProvider } from './theme';

function AppRoutes({
  path,
  deviceId,
}: {
  path: string;
  deviceId: string | null;
}): React.JSX.Element {
  if (path === '#devices' && deviceId) {
    return <DeviceDetailPage device={getDeviceById(deviceId)} />;
  }

  switch (path) {
    case '#devices':
      return <DevicesPage />;
    case '#settings':
      return <SettingsPage />;
    case '#ota':
      return (
        <PlaceholderPage
          title="OTA Updates"
          description="Firmware over-the-air workflows will integrate here in a later epic."
        />
      );
    case '#docs':
      return (
        <PlaceholderPage
          title="Documentation"
          description="The documentation help system will be connected in a later story."
        />
      );
    case '#support':
      return (
        <PlaceholderPage
          title="Support"
          description="Support request channels will be available in a later release."
        />
      );
    case '#dashboard':
    default:
      return <DashboardPage />;
  }
}

function AppShell(): React.JSX.Element {
  const { path, deviceId } = useHashRoute();

  return (
    <AppLayout currentPath={path}>
      <AppRoutes path={path} deviceId={deviceId} />
    </AppLayout>
  );
}

function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}

export default App;
