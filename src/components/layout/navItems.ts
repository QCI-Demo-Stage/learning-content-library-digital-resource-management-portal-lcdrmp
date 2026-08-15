export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const DEFAULT_NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '#dashboard' },
  { id: 'devices', label: 'Devices', href: '#devices' },
  { id: 'ota', label: 'OTA Updates', href: '#ota' },
  { id: 'docs', label: 'Documentation', href: '#docs' },
  { id: 'settings', label: 'Settings', href: '#settings' },
];
