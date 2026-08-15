export interface NavItem {
  id: string;
  label: string;
  href: string;
}

export const primaryNavItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', href: '/dashboard' },
  { id: 'devices', label: 'Devices', href: '/devices' },
  { id: 'settings', label: 'Settings', href: '/settings' },
];

export const footerNavItems: NavItem[] = [
  { id: 'privacy', label: 'Privacy', href: '/settings' },
  { id: 'accessibility', label: 'Accessibility', href: '/settings' },
  { id: 'status', label: 'System Status', href: '/dashboard' },
  { id: 'contact', label: 'Contact', href: '/settings' },
];
