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
  assignedOwner: string;
  notes: string;
}

export const devices: Device[] = [
  {
    id: 'dev-1001',
    name: 'Infusion Pump A12',
    model: 'MedFlow XF-400',
    serialNumber: 'MF-400-88231',
    location: 'ICU Bay 3',
    department: 'Critical Care',
    status: 'online',
    firmwareVersion: '4.2.1',
    lastSeen: '2026-08-15T04:12:00Z',
    configurationProfile: 'ICU Standard Flow',
    assignedOwner: 'Clinical Engineering',
    notes: 'Scheduled calibration due next month.',
  },
  {
    id: 'dev-1002',
    name: 'Patient Monitor B07',
    model: 'VitaWatch Pro 9',
    serialNumber: 'VW-9-44102',
    location: 'Ward 2 Room 214',
    department: 'General Medicine',
    status: 'update-available',
    firmwareVersion: '3.8.0',
    lastSeen: '2026-08-15T03:55:00Z',
    configurationProfile: 'Ward Telemetry Default',
    assignedOwner: 'Biomed Team East',
    notes: 'OTA package 3.9.2 staged for approval.',
  },
  {
    id: 'dev-1003',
    name: 'Ventilator C03',
    model: 'RespiCare V2',
    serialNumber: 'RC-V2-10994',
    location: 'OR Suite 1',
    department: 'Surgery',
    status: 'maintenance',
    firmwareVersion: '5.0.4',
    lastSeen: '2026-08-14T18:20:00Z',
    configurationProfile: 'OR Adult Ventilation',
    assignedOwner: 'Respiratory Therapy',
    notes: 'Filter replacement in progress.',
  },
  {
    id: 'dev-1004',
    name: 'Defibrillator D19',
    model: 'PulseSafe HD',
    serialNumber: 'PS-HD-77810',
    location: 'ED Crash Cart 2',
    department: 'Emergency',
    status: 'offline',
    firmwareVersion: '2.6.3',
    lastSeen: '2026-08-13T22:01:00Z',
    configurationProfile: 'ED Adult/Peds',
    assignedOwner: 'ED Biomed',
    notes: 'Device reported offline after overnight rounds.',
  },
  {
    id: 'dev-1005',
    name: 'Ultrasound Cart E02',
    model: 'SonoGuide M7',
    serialNumber: 'SG-M7-22015',
    location: 'Radiology Bay A',
    department: 'Imaging',
    status: 'online',
    firmwareVersion: '1.4.9',
    lastSeen: '2026-08-15T04:40:00Z',
    configurationProfile: 'Point-of-Care Imaging',
    assignedOwner: 'Imaging Support',
    notes: 'Probe inventory verified this week.',
  },
];

export function getDeviceById(id: string): Device | undefined {
  return devices.find((device) => device.id === id);
}

export function getDeviceStatusLabel(status: DeviceStatus): string {
  switch (status) {
    case 'online':
      return 'Online';
    case 'offline':
      return 'Offline';
    case 'maintenance':
      return 'Maintenance';
    case 'update-available':
      return 'Update available';
    default: {
      const _exhaustive: never = status;
      return _exhaustive;
    }
  }
}

export interface DashboardSummary {
  totalDevices: number;
  online: number;
  offline: number;
  maintenance: number;
  updatesAvailable: number;
}

export function getDashboardSummary(deviceList: Device[] = devices): DashboardSummary {
  return deviceList.reduce<DashboardSummary>(
    (summary, device) => {
      summary.totalDevices += 1;
      if (device.status === 'online') summary.online += 1;
      if (device.status === 'offline') summary.offline += 1;
      if (device.status === 'maintenance') summary.maintenance += 1;
      if (device.status === 'update-available') summary.updatesAvailable += 1;
      return summary;
    },
    {
      totalDevices: 0,
      online: 0,
      offline: 0,
      maintenance: 0,
      updatesAvailable: 0,
    },
  );
}
