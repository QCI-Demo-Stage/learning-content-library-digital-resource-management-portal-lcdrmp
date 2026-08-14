import { PRIMARY_NAV_ITEMS, type NavItem } from './navItems'
import './Navigation.css'

export interface NavigationProps {
  items?: readonly NavItem[]
  ariaLabel?: string
  id?: string
  className?: string
  onNavigate?: () => void
}

export function Navigation({
  items = PRIMARY_NAV_ITEMS,
  ariaLabel = 'Primary',
  id,
  className,
  onNavigate,
}: NavigationProps) {
  const classes = ['site-nav', className].filter(Boolean).join(' ')

  return (
    <nav id={id} className={classes} aria-label={ariaLabel}>
      <ul className="site-nav__list">
        {items.map((item) => (
          <li key={item.id} className="site-nav__item">
            <a className="site-nav__link" href={item.href} onClick={onNavigate}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
