import type { Device } from '@/types/device';

export const devices: Device[] = [
  {
    id: 'dev-1001',
    name: 'Infusion Pump A-12',
    model: 'MedFlow XF-200',
    serialNumber: 'MF-200-88421',
    location: 'ICU Bay 3',
    department: 'Critical Care',
    status: 'online',
    firmwareVersion: '4.2.1',
    lastSeen: '2026-08-15T02:48:00Z',
    assignedOwner: 'Clinical Engineering',
    configurationProfile: 'ICU Standard v3',
    notes: 'Primary infusion line for Bay 3; scheduled calibration next quarter.',
  },
  {
    id: 'dev-1002',
    name: 'Patient Monitor B-04',
    model: 'VitalVue Pro 9',
    serialNumber: 'VV-9-44102',
    location: 'Ward B Room 04',
    department: 'General Medicine',
    status: 'update-available',
    firmwareVersion: '2.8.0',
    lastSeen: '2026-08-15T02:40:00Z',
    assignedOwner: 'Biomed Team North',
    configurationProfile: 'Ward Telemetry v2',
    notes: 'Firmware 2.9.1 approved for staged OTA rollout.',
  },
  {
    id: 'dev-1003',
    name: 'Ventilator C-07',
    model: 'RespiCare Elite',
    serialNumber: 'RC-E-77119',
    location: 'OR Suite 2',
    department: 'Surgery',
    status: 'maintenance',
    firmwareVersion: '6.1.4',
    lastSeen: '2026-08-14T18:12:00Z',
    assignedOwner: 'OR Biomed',
    configurationProfile: 'OR Ventilation Safe Mode',
    notes: 'In preventive maintenance window; return to service pending checklist.',
  },
  {
    id: 'dev-1004',
    name: 'Defibrillator D-01',
    model: 'ShockSafe X1',
    serialNumber: 'SS-X1-10087',
    location: 'ED Crash Cart 1',
    department: 'Emergency',
    status: 'online',
    firmwareVersion: '3.5.2',
    lastSeen: '2026-08-15T02:55:00Z',
    assignedOwner: 'ED Clinical Engineering',
    configurationProfile: 'ED Rapid Response',
    notes: 'Daily readiness check completed.',
  },
  {
    id: 'dev-1005',
    name: 'Dialysis Unit E-09',
    model: 'RenalClear 450',
    serialNumber: 'RC-450-22901',
    location: 'Dialysis Pod 2',
    department: 'Nephrology',
    status: 'offline',
    firmwareVersion: '1.9.7',
    lastSeen: '2026-08-14T09:05:00Z',
    assignedOwner: 'Nephrology Support',
    configurationProfile: 'Outpatient Dialysis Baseline',
    notes: 'Network heartbeat lost; onsite technician assigned.',
  },
  {
    id: 'dev-1006',
    name: 'Imaging Console F-02',
    model: 'ScanHub Control',
    serialNumber: 'SH-C-55033',
    location: 'Radiology Suite A',
    department: 'Radiology',
    status: 'online',
    firmwareVersion: '8.0.3',
    lastSeen: '2026-08-15T02:51:00Z',
    assignedOwner: 'Imaging Informatics',
    configurationProfile: 'Radiology Console Hardened',
    notes: 'Linked to OTA channel for security patches only.',
  },
];

export function getDeviceById(id: string): Device | undefined {
  return devices.find((device) => device.id === id);
}

export function getDeviceStatusCounts(deviceList: Device[] = devices) {
  return deviceList.reduce(
    (counts, device) => {
      counts.total += 1;
      counts[device.status] += 1;
      return counts;
    },
    {
      total: 0,
      online: 0,
      offline: 0,
      maintenance: 0,
      'update-available': 0,
    },
  );
}
