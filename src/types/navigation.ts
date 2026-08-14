export interface NavItem {
  id: string;
  label: string;
  href: string;
  description?: string;
}

export const primaryNavItems: NavItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    href: '#dashboard',
    description: 'Portal overview and equipment status',
  },
  {
    id: 'devices',
    label: 'Devices',
    href: '#devices',
    description: 'Browse and configure medical devices',
  },
  {
    id: 'ota',
    label: 'OTA Updates',
    href: '#ota',
    description: 'Firmware over-the-air update management',
  },
  {
    id: 'docs',
    label: 'Documentation',
    href: '#docs',
    description: 'Help system and product documentation',
  },
  {
    id: 'support',
    label: 'Support',
    href: '#support',
    description: 'Contact support and service requests',
  },
];
