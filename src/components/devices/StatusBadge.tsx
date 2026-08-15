import type { DeviceStatus } from '@/types/device';
import { formatDeviceStatus } from '@/utils/format';

interface StatusBadgeProps {
  status: DeviceStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={`status-badge status-badge--${status}`} data-status={status}>
      {formatDeviceStatus(status)}
    </span>
  );
}
