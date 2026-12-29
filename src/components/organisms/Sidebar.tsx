import { useState } from 'react'
import { NavLink, useLocation } from 'react-router'
import { Count } from '@/components/atoms/Count'
import { Icon } from '@/components/atoms/Icon'
import { Logo } from '@/components/atoms/Logo'
import { menuFor, type MenuItem } from '@/config/menu'
import { cn } from '@/lib/cn'
import { useAuth } from '@/modules/auth/useAuth'

const row = 'flex w-full items-center gap-3 rounded-control px-3 py-2.5 text-sm font-semibold transition'
const link = ({ isActive }: { isActive: boolean }) => cn(row, isActive ? 'bg-surface text-primary shadow-md' : 'hover:bg-on-primary/15')

/** Opción con submenú desplegable; empieza abierta si estás dentro. */
function Group({ item }: { item: MenuItem }) {
  const { pathname } = useLocation()
  const inside = pathname.startsWith(`${item.to}/`)
  const [open, setOpen] = useState(inside)

  return (
    <div>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className={cn(row, 'text-left hover:bg-on-primary/15', inside && 'bg-on-primary/15')}>
        <Icon name={item.icon} className="size-5" />
        <span className="flex-1">{item.label}</span>
        <Icon name="chevron" className={cn('size-4 transition', open && 'rotate-180')} />
      </button>
      {open && (
        <ul className="mt-1 ml-5 space-y-1 border-l border-on-primary/30 pl-3">
          {item.children?.map((child) => (
            <li key={child.to}>
              <NavLink to={child.to} className={link}>
                {child.label}
              </NavLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function Sidebar() {
  const { user } = useAuth()
  const items = menuFor(user?.role)

  return (
    <aside className="sticky top-3 m-3 mr-0 h-[calc(100vh-1.5rem)] w-60 shrink-0 overflow-x-hidden overflow-y-auto [scrollbar-color:var(--color-primary-soft)_transparent] [scrollbar-width:thin] rounded-card bg-linear-to-b from-primary-light to-primary-hover p-4 text-on-primary shadow-lg">
      <Logo light />
      <nav className="mt-5 flex flex-col gap-1 border-t border-on-primary/20 pt-5">
        {items.map((item, i) => (
          <div key={item.to}>
            {item.section !== items[i - 1]?.section && (
              <p className={cn('px-3 pb-2 text-xs font-bold tracking-widest text-on-primary/75 uppercase', i > 0 && 'mt-3 border-t border-on-primary/20 pt-4')}>
                {item.section}
              </p>
            )}
            {item.children ? (
              <Group item={item} />
            ) : (
              <NavLink to={item.to} end={item.end} className={link}>
                <Icon name={item.icon} className="size-5" />
                <span className="flex-1">{item.label}</span>
                {item.badge && <Count value={item.badge} />}
              </NavLink>
            )}
          </div>
        ))}
      </nav>
    </aside>
  )
}
