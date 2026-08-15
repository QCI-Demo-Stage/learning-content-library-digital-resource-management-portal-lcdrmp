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
  configurationProfile: string;
  supportOwner: string;
  notes?: string;
}

export interface DeviceSummaryStats {
  total: number;
  online: number;
  offline: number;
  maintenance: number;
  updateAvailable: number;
}
