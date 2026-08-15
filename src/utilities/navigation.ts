export interface NavItem {
  label: string
  path: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', path: '/' },
  { label: 'Equipment', path: '/equipment' },
  { label: 'OTA Updates', path: '/ota' },
  { label: 'Documentation', path: '/docs' },
  { label: 'Support', path: '/support' },
]

export const CONTACT = {
  email: 'support@hedcsp.example',
  phone: '+1 (800) 555-0147',
  hours: 'Mon–Fri, 08:00–18:00 ET',
} as const

export const LEGAL_LINKS = [
  { label: 'Privacy Policy', path: '/privacy' },
  { label: 'Terms of Use', path: '/terms' },
  { label: 'Accessibility Statement', path: '/accessibility' },
] as const
