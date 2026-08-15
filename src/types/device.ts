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
  assignedOwner: string;
  configurationProfile: string;
  notes: string;
}
