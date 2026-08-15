import type { DeviceStatus } from '@/types/device';

const statusLabels: Record<DeviceStatus, string> = {
  online: 'Online',
  offline: 'Offline',
  maintenance: 'Maintenance',
  'update-available': 'Update available',
};

export function formatDeviceStatus(status: DeviceStatus): string {
  return statusLabels[status];
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}
