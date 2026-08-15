export type DeviceStatus = 'online' | 'offline' | 'maintenance' | 'update-available';

export interface Device {
  id: string;
  name: string;
  model: string;
  serialNumber: string;
  location: string;
  department: string;
  status: DeviceStatus;
  firmwareVersion: string;
  lastSeen: string;
  manufacturer: string;
  supportContact: string;
  notes: string;
}

export interface DashboardMetric {
  id: string;
  label: string;
  value: string;
  description: string;
  tone?: 'default' | 'success' | 'warning' | 'danger';
}
