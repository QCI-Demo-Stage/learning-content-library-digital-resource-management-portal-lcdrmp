import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/layout';
import { DashboardPage } from '@/pages/DashboardPage';
import { DeviceDetailPage } from '@/pages/DeviceDetailPage';
import { DevicesPage } from '@/pages/DevicesPage';
import { PlaceholderPage } from '@/pages/PlaceholderPage';
import { SettingsPage } from '@/pages/SettingsPage';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/devices" element={<DevicesPage />} />
        <Route path="/devices/:deviceId" element={<DeviceDetailPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route
          path="/ota"
          element={
            <PlaceholderPage
              title="OTA Updates"
              description="Plan and monitor firmware rollouts. Full OTA workflows land in a later epic."
            />
          }
        />
        <Route
          path="/docs"
          element={
            <PlaceholderPage
              title="Documentation"
              description="Procedures, release notes, and guided support content will appear here."
            />
          }
        />
        <Route
          path="/privacy"
          element={
            <PlaceholderPage
              title="Privacy"
              description="Privacy policy content for the HEDCSP portal."
            />
          }
        />
        <Route
          path="/accessibility"
          element={
            <PlaceholderPage
              title="Accessibility"
              description="HEDCSP targets WCAG 2.1 AA. Report barriers through your support channel."
            />
          }
        />
        <Route
          path="/status"
          element={
            <PlaceholderPage
              title="System Status"
              description="Operational status for portal services will be published here."
            />
          }
        />
        <Route
          path="/contact"
          element={
            <PlaceholderPage
              title="Contact"
              description="Contact clinical engineering support through your organization directory."
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}
