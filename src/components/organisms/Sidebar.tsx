import { NavLink } from 'react-router'
import { Logo } from '@/components/atoms/Logo'
import { menu } from '@/config/menu'
import { can } from '@/config/permissions'
import { useAuth } from '@/modules/auth/useAuth'
import { cn } from '@/lib/cn'

export function Sidebar() {
  const { user } = useAuth()
  const items = menu.filter((item) => can(user?.role, item.permission))

  return (
    <aside className="border-b border-border bg-surface p-4 md:w-60 md:border-r md:border-b-0">
      <Logo />
      <nav className="mt-4 flex gap-1 overflow-x-auto md:flex-col">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn('rounded-control px-3 py-2 text-sm font-medium', isActive ? 'bg-primary-soft text-primary' : 'text-muted hover:bg-bg')
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
