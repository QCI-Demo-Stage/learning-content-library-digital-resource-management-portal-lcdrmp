export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const PRIMARY_NAV_ITEMS: readonly NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '#dashboard' },
  { id: 'devices', label: 'Devices', href: '#devices' },
  { id: 'ota', label: 'OTA Updates', href: '#ota' },
  { id: 'docs', label: 'Documentation', href: '#docs' },
  { id: 'settings', label: 'Settings', href: '#settings' },
  { id: 'support', label: 'Support', href: '#support' },
] as const;
