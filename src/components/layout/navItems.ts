export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const primaryNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '/' },
  { id: 'devices', label: 'Devices', href: '/devices' },
  { id: 'settings', label: 'Settings', href: '/settings' },
  { id: 'ota', label: 'OTA Updates', href: '/#ota' },
  { id: 'docs', label: 'Documentation', href: '/#docs' },
];

export const footerNavItems: NavItem[] = [
  { id: 'privacy', label: 'Privacy', href: '/#privacy' },
  { id: 'accessibility', label: 'Accessibility', href: '/#accessibility' },
  { id: 'status', label: 'System Status', href: '/#status' },
  { id: 'contact', label: 'Contact', href: '/#contact' },
];
