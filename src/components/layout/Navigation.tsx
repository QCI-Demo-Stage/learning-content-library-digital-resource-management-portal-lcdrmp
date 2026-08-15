import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../utilities/navigation'

interface NavigationProps {
  id?: string
  className?: string
  listClassName?: string
  onNavigate?: () => void
}

export function Navigation({
  id,
  className,
  listClassName = 'nav-list',
  onNavigate,
}: NavigationProps) {
  return (
    <nav id={id} className={className} aria-label="Primary">
      <ul className={listClassName}>
        {NAV_ITEMS.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              className="nav-link"
              onClick={onNavigate}
              end={item.path === '/'}
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
