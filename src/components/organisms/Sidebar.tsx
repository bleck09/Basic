import { NavLink } from 'react-router'
import { Icon } from '@/components/atoms/Icon'
import { Logo } from '@/components/atoms/Logo'
import { menu } from '@/config/menu'
import { can } from '@/config/permissions'
import { cn } from '@/lib/cn'
import { useAuth } from '@/modules/auth/useAuth'

export function Sidebar() {
  const { user } = useAuth()
  const items = menu.filter((item) => can(user?.role, item.permission))

  return (
    <aside className="sticky top-3 m-3 mr-0 h-[calc(100vh-1.5rem)] w-60 shrink-0 overflow-y-auto rounded-card bg-linear-to-b from-primary-light to-primary-hover p-4 text-on-primary shadow-lg">
      <Logo light />
      <nav className="mt-5 flex gap-1 overflow-x-auto md:flex-col">
        {items.map((item, i) => (
          <div key={item.to} className="shrink-0">
            {item.section !== items[i - 1]?.section && (
              <p className={cn('hidden px-3 pb-2 text-xs font-bold tracking-widest text-on-primary/75 uppercase md:block', i > 0 && 'mt-3 border-t border-on-primary/20 pt-4')}>
                {item.section}
              </p>
            )}
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn('flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-semibold transition', isActive ? 'bg-surface text-primary shadow-md' : 'hover:bg-on-primary/15')
              }
            >
              <Icon name={item.icon} className="size-5" />
              {item.label}
            </NavLink>
          </div>
        ))}
      </nav>
    </aside>
  )
}
