import type { DashboardMetric, Device } from '../types/device';

export const DEVICES: Device[] = [
  {
    id: 'dev-1001',
    name: 'Infusion Pump A12',
    model: 'IP-4500',
    serialNumber: 'SN-IP-4500-1001',
    location: 'ICU Bay 3',
    department: 'Intensive Care',
    status: 'online',
    firmwareVersion: '3.2.1',
    lastSeen: '2026-08-15T08:42:00Z',
    manufacturer: 'MediFlow Systems',
    supportContact: 'clinical-support@hedcsp.example',
    notes: 'Primary infusion pump for cardiac ICU protocols.',
  },
  {
    id: 'dev-1002',
    name: 'Patient Monitor B07',
    model: 'PM-220',
    serialNumber: 'SN-PM-220-1002',
    location: 'Ward 2 Room 14',
    department: 'General Medicine',
    status: 'update-available',
    firmwareVersion: '5.0.4',
    lastSeen: '2026-08-15T08:15:00Z',
    manufacturer: 'VitalSense',
    supportContact: 'ota@hedcsp.example',
    notes: 'Firmware 5.1.0 available. Schedule during low census.',
  },
  {
    id: 'dev-1003',
    name: 'Ventilator C03',
    model: 'VX-900',
    serialNumber: 'SN-VX-900-1003',
    location: 'OR Suite 1',
    department: 'Surgery',
    status: 'maintenance',
    firmwareVersion: '2.8.0',
    lastSeen: '2026-08-14T22:10:00Z',
    manufacturer: 'AirLife Medical',
    supportContact: 'biomed@hedcsp.example',
    notes: 'Preventive maintenance in progress. Expected return 16 Aug.',
  },
  {
    id: 'dev-1004',
    name: 'Defibrillator D19',
    model: 'DF-310',
    serialNumber: 'SN-DF-310-1004',
    location: 'ED Crash Cart 2',
    department: 'Emergency',
    status: 'online',
    firmwareVersion: '1.9.7',
    lastSeen: '2026-08-15T08:55:00Z',
    manufacturer: 'PulseSafe',
    supportContact: 'clinical-support@hedcsp.example',
    notes: 'Daily readiness check completed.',
  },
  {
    id: 'dev-1005',
    name: 'Ultrasound Cart E02',
    model: 'US-Pro 12',
    serialNumber: 'SN-US-12-1005',
    location: 'Imaging Lab B',
    department: 'Radiology',
    status: 'offline',
    firmwareVersion: '4.4.2',
    lastSeen: '2026-08-13T16:02:00Z',
    manufacturer: 'EchoPoint',
    supportContact: 'biomed@hedcsp.example',
    notes: 'Network adapter offline. Biomed ticket #4821 open.',
  },
  {
    id: 'dev-1006',
    name: 'Dialysis Unit F11',
    model: 'HD-780',
    serialNumber: 'SN-HD-780-1006',
    location: 'Dialysis Pod 4',
    department: 'Nephrology',
    status: 'online',
    firmwareVersion: '6.1.0',
    lastSeen: '2026-08-15T08:50:00Z',
    manufacturer: 'RenalTech',
    supportContact: 'clinical-support@hedcsp.example',
    notes: 'Configured for nocturnal therapy protocols.',
  },
];

export function getDeviceById(id: string): Device | undefined {
  return DEVICES.find((device) => device.id === id);
}

export function getDashboardMetrics(devices: Device[] = DEVICES): DashboardMetric[] {
  const online = devices.filter((d) => d.status === 'online').length;
  const updates = devices.filter((d) => d.status === 'update-available').length;
  const maintenance = devices.filter((d) => d.status === 'maintenance').length;
  const offline = devices.filter((d) => d.status === 'offline').length;

  return [
    {
      id: 'total',
      label: 'Registered devices',
      value: String(devices.length),
      description: 'Equipment tracked in this facility',
    },
    {
      id: 'online',
      label: 'Online',
      value: String(online),
      description: 'Devices reporting healthy telemetry',
      tone: 'success',
    },
    {
      id: 'updates',
      label: 'Updates available',
      value: String(updates),
      description: 'Devices with pending OTA firmware',
      tone: 'warning',
    },
    {
      id: 'attention',
      label: 'Needs attention',
      value: String(maintenance + offline),
      description: 'Offline or in maintenance',
      tone: maintenance + offline > 0 ? 'danger' : 'default',
    },
  ];
}

export const STATUS_LABELS: Record<Device['status'], string> = {
  online: 'Online',
  offline: 'Offline',
  maintenance: 'Maintenance',
  'update-available': 'Update available',
};
