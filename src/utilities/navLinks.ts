export interface NavLinkItem {
  id: string;
  label: string;
  path: string;
  description?: string;
}

/** Primary application navigation destinations for the HEDCSP portal. */
export const PRIMARY_NAV_LINKS: NavLinkItem[] = [
  {
    id: 'home',
    label: 'Home',
    path: '/',
    description: 'Portal overview and quick actions',
  },
  {
    id: 'equipment',
    label: 'Equipment',
    path: '/equipment',
    description: 'Browse and configure healthcare equipment',
  },
  {
    id: 'ota',
    label: 'OTA Updates',
    path: '/ota',
    description: 'Firmware over-the-air update management',
  },
  {
    id: 'docs',
    label: 'Documentation',
    path: '/docs',
    description: 'Help system and product documentation',
  },
  {
    id: 'support',
    label: 'Support',
    path: '/support',
    description: 'Contact support and service requests',
  },
];

export const FOOTER_LEGAL_LINKS: NavLinkItem[] = [
  { id: 'privacy', label: 'Privacy Policy', path: '/privacy' },
  { id: 'terms', label: 'Terms of Use', path: '/terms' },
  { id: 'accessibility', label: 'Accessibility', path: '/accessibility' },
];

export const CONTACT_INFO = {
  email: 'support@hedcsp.example',
  phone: '+1 (800) 555-0142',
  address: 'Healthcare Equipment Digital Configuration & Support Portal',
} as const;
