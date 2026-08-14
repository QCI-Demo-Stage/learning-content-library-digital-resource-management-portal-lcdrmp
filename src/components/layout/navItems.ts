export interface NavItem {
  id: string;
  label: string;
  href: string;
  current?: boolean;
}

export const primaryNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '#dashboard', current: true },
  { id: 'devices', label: 'Devices', href: '#devices' },
  { id: 'ota', label: 'OTA Updates', href: '#ota' },
  { id: 'docs', label: 'Documentation', href: '#docs' },
  { id: 'support', label: 'Support', href: '#support' },
];

export const footerNavItems: NavItem[] = [
  { id: 'privacy', label: 'Privacy', href: '#privacy' },
  { id: 'accessibility', label: 'Accessibility', href: '#accessibility' },
  { id: 'status', label: 'System Status', href: '#status' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];
