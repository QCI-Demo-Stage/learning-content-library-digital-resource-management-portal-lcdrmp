export type DeviceStatus =
  'online' | 'offline' | 'maintenance' | 'update-available';

export interface Device {
  id: string;
  name: string;
  model: string;
  serialNumber: string;
  location: string;
  status: DeviceStatus;
  firmwareVersion: string;
  lastSeen: string;
  department: string;
  manufacturer: string;
  installedAt: string;
  notes: string;
}

export const DEVICES: readonly Device[] = [
  {
    id: 'dev-1001',
    name: 'Infusion Pump A-12',
    model: 'IP-4500',
    serialNumber: 'SN-IP-4500-1001',
    location: 'ICU Bay 3',
    status: 'online',
    firmwareVersion: '3.2.1',
    lastSeen: '2026-08-15T03:12:00Z',
    department: 'Intensive Care',
    manufacturer: 'MediFlow Systems',
    installedAt: '2024-03-18',
    notes: 'Primary infusion line for critical care protocols.',
  },
  {
    id: 'dev-1002',
    name: 'Patient Monitor B-04',
    model: 'PM-920',
    serialNumber: 'SN-PM-920-1002',
    location: 'Ward 2 Room 214',
    status: 'update-available',
    firmwareVersion: '5.0.4',
    lastSeen: '2026-08-15T02:48:00Z',
    department: 'General Medicine',
    manufacturer: 'VitalSense',
    installedAt: '2023-11-02',
    notes: 'OTA update 5.1.0 pending clinician acknowledgement.',
  },
  {
    id: 'dev-1003',
    name: 'Ventilator C-07',
    model: 'VX-210',
    serialNumber: 'SN-VX-210-1003',
    location: 'OR Suite 1',
    status: 'maintenance',
    firmwareVersion: '2.8.0',
    lastSeen: '2026-08-14T21:05:00Z',
    department: 'Surgery',
    manufacturer: 'AirwayTech',
    installedAt: '2022-07-29',
    notes: 'Scheduled calibration in progress.',
  },
  {
    id: 'dev-1004',
    name: 'Defibrillator D-01',
    model: 'DF-300',
    serialNumber: 'SN-DF-300-1004',
    location: 'Emergency Bay A',
    status: 'online',
    firmwareVersion: '4.1.2',
    lastSeen: '2026-08-15T03:40:00Z',
    department: 'Emergency',
    manufacturer: 'RescuePulse',
    installedAt: '2025-01-09',
    notes: 'Ready for emergency response workflows.',
  },
  {
    id: 'dev-1005',
    name: 'Ultrasound E-09',
    model: 'US-770',
    serialNumber: 'SN-US-770-1005',
    location: 'Imaging Suite B',
    status: 'offline',
    firmwareVersion: '1.9.6',
    lastSeen: '2026-08-13T16:22:00Z',
    department: 'Radiology',
    manufacturer: 'SonoClear',
    installedAt: '2021-09-14',
    notes: 'Network connectivity check required.',
  },
] as const;

export const DEVICE_STATUS_LABELS: Record<DeviceStatus, string> = {
  online: 'Online',
  offline: 'Offline',
  maintenance: 'Maintenance',
  'update-available': 'Update available',
};

export function getDeviceById(id: string): Device | undefined {
  return DEVICES.find((device) => device.id === id);
}

export function getDeviceStatusCounts(): Record<DeviceStatus, number> {
  return DEVICES.reduce(
    (counts, device) => {
      counts[device.status] += 1;
      return counts;
    },
    {
      online: 0,
      offline: 0,
      maintenance: 0,
      'update-available': 0,
    } as Record<DeviceStatus, number>,
  );
}
