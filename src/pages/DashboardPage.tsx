import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dashboard } from '@/components/dashboard/Dashboard';
import { devices, getDeviceSummaryStats } from '@/data/devices';

export function DashboardPage() {
  const navigate = useNavigate();
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const stats = getDeviceSummaryStats(devices);
  const recentDevices = devices.slice(0, 4);

  return (
    <div className="container">
      <Dashboard
        stats={stats}
        recentDevices={recentDevices}
        selectedDeviceId={selectedDeviceId}
        onSelectDevice={(deviceId) => {
          setSelectedDeviceId(deviceId);
          void navigate(`/devices/${deviceId}`);
        }}
      />
    </div>
  );
}
