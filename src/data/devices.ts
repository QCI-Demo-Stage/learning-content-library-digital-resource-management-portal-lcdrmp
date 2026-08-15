import type { Device, DeviceSummaryStats } from '@/types/device';

export const devices: Device[] = [
  {
    id: 'dev-1001',
    name: 'Infusion Pump A-12',
    model: 'MediFlow X200',
    serialNumber: 'MF-X200-88421',
    location: 'ICU Bay 3',
    department: 'Critical Care',
    status: 'online',
    firmwareVersion: '3.4.1',
    lastSeen: '2026-08-15T08:12:00Z',
    configurationProfile: 'ICU Standard v2',
    supportOwner: 'Clinical Engineering',
    notes: 'Scheduled for quarterly calibration next month.',
  },
  {
    id: 'dev-1002',
    name: 'Patient Monitor B-04',
    model: 'VitaWatch Pro',
    serialNumber: 'VW-PRO-55210',
    location: 'Ward 2 Room 214',
    department: 'General Medicine',
    status: 'update-available',
    firmwareVersion: '5.1.0',
    lastSeen: '2026-08-15T07:55:00Z',
    configurationProfile: 'Ward Telemetry v1',
    supportOwner: 'Biomed Team East',
  },
  {
    id: 'dev-1003',
    name: 'Ventilator C-07',
    model: 'RespiraAir 900',
    serialNumber: 'RA-900-33108',
    location: 'OR Suite 1',
    department: 'Surgery',
    status: 'maintenance',
    firmwareVersion: '2.9.8',
    lastSeen: '2026-08-14T22:40:00Z',
    configurationProfile: 'OR Critical v3',
    supportOwner: 'Clinical Engineering',
    notes: 'Filter replacement in progress.',
  },
  {
    id: 'dev-1004',
    name: 'Defibrillator D-02',
    model: 'PulseSafe Elite',
    serialNumber: 'PS-EL-11994',
    location: 'Emergency Bay A',
    department: 'Emergency',
    status: 'offline',
    firmwareVersion: '4.0.2',
    lastSeen: '2026-08-13T16:18:00Z',
    configurationProfile: 'ED Rapid Response v1',
    supportOwner: 'Biomed Team West',
  },
  {
    id: 'dev-1005',
    name: 'Imaging Console E-11',
    model: 'ScanLink Hub',
    serialNumber: 'SL-HUB-77450',
    location: 'Radiology Lab 2',
    department: 'Radiology',
    status: 'online',
    firmwareVersion: '1.8.5',
    lastSeen: '2026-08-15T08:01:00Z',
    configurationProfile: 'Imaging Baseline v4',
    supportOwner: 'Imaging Support Desk',
  },
  {
    id: 'dev-1006',
    name: 'Syringe Pump F-19',
    model: 'DoseSure Mini',
    serialNumber: 'DS-MIN-22017',
    location: 'NICU Pod B',
    department: 'Neonatal',
    status: 'online',
    firmwareVersion: '6.2.0',
    lastSeen: '2026-08-15T08:20:00Z',
    configurationProfile: 'NICU Precision v2',
    supportOwner: 'Clinical Engineering',
  },
];

export function getDeviceById(id: string): Device | undefined {
  return devices.find((device) => device.id === id);
}

export function getDeviceSummaryStats(items: Device[] = devices): DeviceSummaryStats {
  return items.reduce<DeviceSummaryStats>(
    (stats, device) => {
      stats.total += 1;
      switch (device.status) {
        case 'online':
          stats.online += 1;
          break;
        case 'offline':
          stats.offline += 1;
          break;
        case 'maintenance':
          stats.maintenance += 1;
          break;
        case 'update-available':
          stats.updateAvailable += 1;
          break;
      }
      return stats;
    },
    { total: 0, online: 0, offline: 0, maintenance: 0, updateAvailable: 0 },
  );
}

export const defaultSettings = {
  displayName: 'Alex Rivera',
  email: 'alex.rivera@example.hospital',
  organization: 'Northside Medical Center',
  timezone: 'America/New_York',
  language: 'en-US',
  notificationsEnabled: true,
  notificationChannel: 'both' as const,
  highContrast: false,
  reduceMotion: false,
  density: 'comfortable' as const,
};
